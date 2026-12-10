// Reads Claude Code's stream-json output into the facts a trial record needs.
// The format belongs to Claude Code and can change between releases, so every
// field is read defensively and a missing one becomes null, never a crash.

import type { SessionFacts } from '../core/types.ts';

export type Json = Record<string, unknown>;

export const asObject = (value: unknown): Json => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : {});
export const asString = (value: unknown): string | null => (typeof value === 'string' ? value : null);
export const asNumber = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

// A list field may hold plain names or objects with a name.
function names(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === 'string' ? entry : asString(asObject(entry).name)))
    .filter((name): name is string => name !== null);
}

// Plugins that ship inside Claude Code report the path "builtin". They are part
// of plain Claude Code, so they belong in the baseline.
function isBuiltin(entry: unknown): boolean {
  const plugin = asObject(entry);
  return plugin.path === 'builtin' || (typeof plugin.source === 'string' && plugin.source.endsWith('@builtin'));
}

export function parseEvents(transcript: string): Json[] {
  return transcript
    .split(/\r?\n/)
    .filter((line) => line.trim().startsWith('{'))
    .flatMap((line) => {
      try {
        return [asObject(JSON.parse(line))];
      } catch {
        return [];
      }
    });
}

export function sessionFacts(transcript: string): SessionFacts {
  const events = parseEvents(transcript);
  const init = events.find((event) => event.type === 'system' && event.subtype === 'init') ?? {};
  const result = [...events].reverse().find((event) => event.type === 'result') ?? {};
  const usage = asObject(result.usage);
  let toolCalls = 0;
  let lastText = '';
  for (const event of events) {
    if (event.type !== 'assistant') continue;
    const content = asObject(event.message).content;
    if (!Array.isArray(content)) continue;
    const texts: string[] = [];
    for (const block of content.map(asObject)) {
      if (block.type === 'tool_use') toolCalls++;
      if (block.type === 'text' && typeof block.text === 'string') texts.push(block.text);
    }
    if (texts.length > 0) lastText = texts.join('\n');
  }
  return {
    model: asString(init.model),
    claudeCodeVersion: asString(init.claude_code_version),
    cwd: asString(init.cwd),
    plugins: names(Array.isArray(init.plugins) ? init.plugins.filter((entry) => !isBuiltin(entry)) : []),
    builtinPlugins: names(Array.isArray(init.plugins) ? init.plugins.filter(isBuiltin) : []),
    memoryPaths: Object.values(asObject(init.memory_paths)).filter((path): path is string => typeof path === 'string'),
    mcpServers: names(init.mcp_servers),
    skills: names(init.skills),
    tools: names(init.tools),
    finalText: asString(result.result) ?? lastText,
    turns: asNumber(result.num_turns),
    toolCalls,
    tokens: {
      input: asNumber(usage.input_tokens) ?? 0,
      output: asNumber(usage.output_tokens) ?? 0,
      cacheRead: asNumber(usage.cache_read_input_tokens) ?? 0,
      cacheWrite: asNumber(usage.cache_creation_input_tokens) ?? 0,
    },
    costUsd: asNumber(result.total_cost_usd),
    isError: result.is_error === true || (typeof result.subtype === 'string' && result.subtype !== 'success'),
  };
}

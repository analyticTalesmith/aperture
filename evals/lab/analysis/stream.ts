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

// The additionalContext a SessionStart hook printed, counted only when the hook exited 0.
function sessionStartContext(event: Json): number {
  if (event.type !== 'system' || event.subtype !== 'hook_response' || event.hook_event !== 'SessionStart') return 0;
  if (event.exit_code !== 0) return 0;
  try {
    const context = asObject(asObject(JSON.parse(asString(event.output) ?? '')).hookSpecificOutput).additionalContext;
    return typeof context === 'string' ? context.length : 0;
  } catch {
    return 0;
  }
}

// Claude Code names the subagent tool Task in some releases and Agent in others.
const agentTools = new Set(['Task', 'Agent']);

// A skill as the Skill tool call names it: the input's skill field (command or name in other
// releases), without a leading slash or any arguments typed after the name.
function skillOf(input: Json): string | null {
  const raw = asString(input.skill) ?? asString(input.command) ?? asString(input.name);
  const name = raw?.trim().replace(/^\//, '').split(/\s+/)[0] ?? '';
  return name === '' ? null : name;
}

export function sessionFacts(transcript: string): SessionFacts {
  const events = parseEvents(transcript);
  const init = events.find((event) => event.type === 'system' && event.subtype === 'init') ?? {};
  const result = [...events].reverse().find((event) => event.type === 'result') ?? {};
  const usage = asObject(result.usage);
  let toolCalls = 0;
  let lastText = '';
  const skillCalls: string[] = [];
  const agentCalls: string[] = [];
  for (const event of events) {
    if (event.type !== 'assistant') continue;
    const content = asObject(event.message).content;
    if (!Array.isArray(content)) continue;
    const texts: string[] = [];
    for (const block of content.map(asObject)) {
      if (block.type === 'tool_use') {
        toolCalls++;
        const input = asObject(block.input);
        const skill = block.name === 'Skill' ? skillOf(input) : null;
        if (skill) skillCalls.push(skill);
        const agent = agentTools.has(asString(block.name) ?? '') ? asString(input.subagent_type) : null;
        if (agent) agentCalls.push(agent.trim());
      }
      if (block.type === 'text' && typeof block.text === 'string') texts.push(block.text);
    }
    if (texts.length > 0) lastText = texts.join('\n');
  }
  return {
    model: asString(init.model),
    claudeCodeVersion: asString(init.claude_code_version),
    cwd: asString(init.cwd),
    plugins: names(Array.isArray(init.plugins) ? init.plugins.filter((entry) => !isBuiltin(entry)) : []),
    pluginSources: Array.isArray(init.plugins)
      ? init.plugins.filter((entry) => !isBuiltin(entry)).map((entry) => asString(asObject(entry).source) ?? '')
      : [],
    sessionStartContextChars: events.reduce((sum, event) => sum + sessionStartContext(event), 0),
    builtinPlugins: names(Array.isArray(init.plugins) ? init.plugins.filter(isBuiltin) : []),
    memoryPaths: Object.values(asObject(init.memory_paths)).filter((path): path is string => typeof path === 'string'),
    mcpServers: names(init.mcp_servers),
    skills: names(init.skills),
    tools: names(init.tools),
    skillCalls,
    agentCalls,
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

const editTools = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const forward = (path: string) => path.replaceAll('\\', '/');

// The files the session edited through its file tools, relative to its working
// folder, each listed once in the order of its first edit. Edits made through
// the shell don't appear here; the diff still has them.
export function editedFiles(transcript: string, cwd: string | null): string[] {
  const root = cwd ? `${forward(cwd).replace(/\/$/, '')}/` : null;
  const files: string[] = [];
  for (const event of parseEvents(transcript)) {
    if (event.type !== 'assistant') continue;
    const content = asObject(event.message).content;
    if (!Array.isArray(content)) continue;
    for (const block of content.map(asObject)) {
      const path = asString(asObject(block.input).file_path) ?? asString(asObject(block.input).notebook_path);
      if (block.type !== 'tool_use' || !editTools.has(asString(block.name) ?? '') || !path) continue;
      const full = forward(path);
      const relative = root && full.toLowerCase().startsWith(root.toLowerCase()) ? full.slice(root.length) : full.replace(/^\.\//, '');
      if (!files.includes(relative)) files.push(relative);
    }
  }
  return files;
}

// Problems the trial environment caused, rather than Claude: a tool call the
// permission rules refused, or an API error such as a failed login. Claude
// can't report these itself without seeing something the plain arm doesn't, so
// the lab reads them from the transcript. Paths in commands are shortened.
export function harnessProblems(transcript: string): string[] {
  const problems: string[] = [];
  for (const event of parseEvents(transcript)) {
    const error = asString(event.error);
    if (error) problems.push(`API error: ${error}`);
    if (event.type !== 'result') continue;
    const denials = Array.isArray(event.permission_denials) ? event.permission_denials.map(asObject) : [];
    for (const denial of denials) {
      const command = asString(asObject(denial.tool_input).command) ?? asString(asObject(denial.tool_input).file_path) ?? '';
      const shown = command.replace(/[A-Za-z]:[/][^\s"';&|]*|\/[^\s"';&|]*\/[^\s"';&|]*/g, '<path>').slice(0, 80);
      problems.push(`refused ${asString(denial.tool_name) ?? 'tool'}${shown ? `: ${shown}` : ''}`);
    }
  }
  return problems;
}

// The session id a headless session reports in its init event, so a later session can resume it.
export function sessionIdOf(transcript: string): string | null {
  const init = parseEvents(transcript).find((event) => event.type === 'system' && event.subtype === 'init');
  return asString(init?.session_id) ?? null;
}

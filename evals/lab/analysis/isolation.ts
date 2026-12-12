// The isolation proof from decision 0010. A trial is scored only when its own
// evidence shows that none of the developer's Claude Code config loaded and
// nothing outside the workspace changed. A rung 0 arm that quietly loaded a
// user skill would make every comparison wrong, so the check is per trial.
//
// Plain Claude Code ships its own plugins and skills. Those are part of the
// baseline, so they are compared against a reference list recorded for each
// Claude Code version (evals/builtins.json). A version with no list is refused
// until I review its built-ins once.

import type { ExpectedPlugin, IsolationEvidence, IsolationResult, SessionFacts } from '../core/types.ts';

const normalise = (path: string) => path.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase();
const inside = (path: string, folder: string) => normalise(path).startsWith(`${normalise(folder)}/`);

// Arms above rung 0 load their own modules; those names are allowed. A plugin
// arm expects exactly its own plugin: it must load, from the lab's marketplace,
// with all of its skills and its SessionStart context, and nothing else may.
export function proveIsolation(evidence: IsolationEvidence, allowed: { skills?: string[]; plugin?: ExpectedPlugin } = {}): IsolationResult {
  const failures: string[] = [];
  const { facts, builtins } = evidence;
  const { plugin } = allowed;
  if (facts.cwd === null) failures.push('the session reported no working folder');
  else if (normalise(facts.cwd) !== normalise(evidence.workspace)) failures.push('the session ran outside the trial workspace');
  const extraPlugins = facts.plugins.filter((name) => name !== plugin?.name);
  if (extraPlugins.length > 0) failures.push(`non-built-in plugins loaded: ${extraPlugins.join(', ')}`);
  if (plugin) failures.push(...pluginFailures(facts, plugin));
  const allowedSkills = [...(allowed.skills ?? []), ...(plugin?.skills ?? [])];
  if (builtins === null) {
    failures.push(`no reference list of built-in skills and plugins for Claude Code ${facts.claudeCodeVersion ?? 'unknown'}`);
  } else {
    const unknownPlugins = facts.builtinPlugins.filter((name) => !builtins.plugins.includes(name));
    if (unknownPlugins.length > 0) failures.push(`built-in plugins not in the reference list: ${unknownPlugins.join(', ')}`);
    const extraSkills = facts.skills.filter((name) => !builtins.skills.includes(name) && !allowedSkills.includes(name));
    if (extraSkills.length > 0) failures.push(`skills not in the reference list: ${extraSkills.join(', ')}`);
  }
  const strayMemory = facts.memoryPaths.filter((path) => !inside(path, evidence.trialRoot));
  if (strayMemory.length > 0) failures.push('a memory path points outside the trial folder');
  if (facts.mcpServers.length > 0) failures.push(`MCP servers loaded: ${facts.mcpServers.join(', ')}`);
  if (!evidence.canaryUnchanged) failures.push('something beside the workspace changed: the canary was edited or a new file appeared');
  if (evidence.debugLogMentionsUserConfig) failures.push('the debug log shows the real user config folder was read');
  return { ok: failures.length === 0, failures };
}

// A plugin arm's trial counts only if the help it measures actually arrived: the
// plugin loaded once, from the lab's own marketplace, with every skill it ships,
// and its SessionStart hook put context into the session.
function pluginFailures(facts: SessionFacts, plugin: ExpectedPlugin): string[] {
  const failures: string[] = [];
  const loaded = facts.plugins.filter((name) => name === plugin.name).length;
  if (loaded !== 1) failures.push(`the arm's plugin ${plugin.name} loaded ${loaded} times, not once`);
  const sources = facts.pluginSources ?? [];
  if (loaded === 1 && !(sources.length === 1 && sources[0] === plugin.source))
    failures.push(`the plugin came from ${sources.join(', ') || 'an unknown source'}, not ${plugin.source}`);
  const missing = plugin.skills.filter((name) => !facts.skills.includes(name));
  if (missing.length > 0) failures.push(`the plugin's skills did not load: ${missing.join(', ')}`);
  if (plugin.sessionStartContext && !(facts.sessionStartContextChars && facts.sessionStartContextChars > 0))
    failures.push("the plugin's SessionStart hook injected no context");
  return failures;
}

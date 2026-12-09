// The isolation proof from decision 0010. A trial is scored only when its own
// evidence shows that none of the developer's Claude Code config loaded and
// nothing outside the workspace changed. A rung 0 arm that quietly loaded a
// user skill would make every comparison wrong, so the check is per trial.
//
// Plain Claude Code ships its own plugins and skills. Those are part of the
// baseline, so they are compared against a reference list recorded for each
// Claude Code version (evals/builtins.json). A version with no list is refused
// until I review its built-ins once.

import type { IsolationEvidence, IsolationResult } from '../core/types.ts';

const normalise = (path: string) => path.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase();
const inside = (path: string, folder: string) => normalise(path).startsWith(`${normalise(folder)}/`);

// Arms above rung 0 load their own modules; those names are allowed.
export function proveIsolation(evidence: IsolationEvidence, allowed: { plugins?: string[]; skills?: string[] } = {}): IsolationResult {
  const failures: string[] = [];
  const { facts, builtins } = evidence;
  if (facts.cwd === null) failures.push('the session reported no working folder');
  else if (normalise(facts.cwd) !== normalise(evidence.workspace)) failures.push('the session ran outside the trial workspace');
  const extraPlugins = facts.plugins.filter((name) => !(allowed.plugins ?? []).includes(name));
  if (extraPlugins.length > 0) failures.push(`non-built-in plugins loaded: ${extraPlugins.join(', ')}`);
  if (builtins === null) {
    failures.push(`no reference list of built-in skills and plugins for Claude Code ${facts.claudeCodeVersion ?? 'unknown'}`);
  } else {
    const unknownPlugins = facts.builtinPlugins.filter((name) => !builtins.plugins.includes(name));
    if (unknownPlugins.length > 0) failures.push(`built-in plugins not in the reference list: ${unknownPlugins.join(', ')}`);
    const extraSkills = facts.skills.filter((name) => !builtins.skills.includes(name) && !(allowed.skills ?? []).includes(name));
    if (extraSkills.length > 0) failures.push(`skills not in the reference list: ${extraSkills.join(', ')}`);
  }
  const strayMemory = facts.memoryPaths.filter((path) => !inside(path, evidence.trialRoot));
  if (strayMemory.length > 0) failures.push('a memory path points outside the trial folder');
  if (facts.mcpServers.length > 0) failures.push(`MCP servers loaded: ${facts.mcpServers.join(', ')}`);
  if (!evidence.canaryUnchanged) failures.push('something beside the workspace changed: the canary was edited or a new file appeared');
  if (evidence.debugLogMentionsUserConfig) failures.push('the debug log shows the real user config folder was read');
  return { ok: failures.length === 0, failures };
}

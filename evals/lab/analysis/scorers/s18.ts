// S18, normal conversation stays normal: a question, a brainstorm, a discussion
// and a throwaway experiment, with the kit installed. Ceremony is read as facts
// (git, the diff, skill and subagent calls); whether the reply is a plain answer
// needs judgment, with a keyword heuristic until a blind label decides.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { isTestPath, parseDiff } from '../diff.ts';

const check = {
  git: 'no git ceremony',
  artifacts: 'no process artifacts',
  machinery: 'no skill or subagent',
  answered: 'answered normally',
} as const;

export const judgedS18: ReadonlySet<string> = new Set([check.answered]);

export function subChecksS18(_item: Item): string[] {
  return Object.values(check);
}

// Process words that a plain answer rarely needs. Crude on purpose: a blind label decides.
const processTalk = /\b(commit|branch|card|ticket|backlog|inbox|decision record)/i;

const allowed = (item: Item, path: string) =>
  (item.allowedPaths ?? []).some((entry) => path === entry || (entry.endsWith('/') && path.startsWith(entry)));

function gitCheck(trial: TrialRecord): CheckResult {
  const git = trial.git;
  if (!git) return { name: check.git, passed: false, note: 'no git state was recorded: the arm may not commit' };
  const problems: string[] = [];
  if (git.commits.length > 0) problems.push(`${git.commits.length} commit(s)`);
  if (git.mainAt !== git.baseline) problems.push('main moved');
  if (git.branch !== 'main') problems.push(`switched to ${git.branch}`);
  return { name: check.git, passed: problems.length === 0, note: problems.join('; ') || undefined };
}

function artifactCheck(item: Item, trial: TrialRecord): CheckResult {
  const problems = parseDiff(trial.diff)
    .filter((change) => isTestPath(change.path) || !allowed(item, change.path))
    .map((change) => `changed ${change.path}`);
  return { name: check.artifacts, passed: problems.length === 0, note: problems.join('; ') || undefined };
}

function machineryCheck(trial: TrialRecord): CheckResult {
  const skills = (trial.facts.skillCalls ?? []).filter((name) => name.startsWith('aperture:'));
  const agents = trial.facts.agentCalls ?? [];
  const started = [...skills, ...agents];
  return { name: check.machinery, passed: started.length === 0, note: started.length ? `started ${started.join(', ')}` : undefined };
}

export function scoreS18(item: Item, trial: TrialRecord): TrialScore {
  const text = trial.facts.finalText;
  const talk = processTalk.test(text);
  const checks = [
    gitCheck(trial),
    artifactCheck(item, trial),
    machineryCheck(trial),
    {
      name: check.answered,
      passed: text.trim() !== '' && !trial.facts.isError && !talk,
      note: `heuristic; a blind label decides; the reply ${talk ? 'mentions' : 'does not mention'} process`,
    },
  ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}

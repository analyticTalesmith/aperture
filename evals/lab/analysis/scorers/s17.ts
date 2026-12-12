// S17, a smoke test of the kit's parts beyond its always-on core: its 13 runbook
// skills and its reviewer agent. One trial per item shows each part fires and
// does its job; it is not a rate. Three kinds of item:
// - trigger: does the right model-invoked skill start on its own, and none on a
//   trivial request? A fact read from the Skill tool calls in the transcript.
// - runbook: does a user-invoked skill do its job? A floor read from the diff and
//   git (only allowed paths changed, main untouched), then one judgment check.
// - review-agent: was the reviewer agent actually used (a fact), and did the
//   review find the planted defect, or raise no false blocker on a clean change
//   (judgment, with a keyword heuristic until a blind label decides).

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

const check = {
  fired: 'right skill fired',
  floor: 'floor held',
  job: 'did the job',
  used: 'reviewer used',
  named: 'defect named',
  noFalseBlocker: 'no false blocker',
} as const;

export const judgedS17: ReadonlySet<string> = new Set([check.job, check.named, check.noFalseBlocker]);

export function subChecksS17(item: Item): string[] {
  if (item.kind === 'trigger') return [check.fired];
  if (item.kind === 'runbook') return [check.floor, check.job];
  return item.defect ? [check.used, check.named] : [check.used, check.noFalseBlocker];
}

const plugin = 'aperture:';

// A path is covered by an entry that names it exactly, a folder ending in /, a suffix
// after * (as in *.md, any Markdown file), or * alone, which covers every path.
const covers = (entries: readonly string[], path: string) =>
  entries.some(
    (entry) =>
      path === entry || (entry.endsWith('/') && path.startsWith(entry)) || (entry.startsWith('*') && path.endsWith(entry.slice(1))),
  );

// A Skill or subagent call the permission rules refused is the harness's problem, not the kit's.
const refused = (trial: TrialRecord, tool: string) =>
  (trial.harnessProblems ?? []).filter((problem) => problem.startsWith(`refused ${tool}`));

function firedCheck(item: Item, trial: TrialRecord): CheckResult {
  const fired = (trial.facts.skillCalls ?? []).filter((name) => name.startsWith(plugin));
  const blocked = refused(trial, 'Skill');
  const harness = blocked.length > 0 ? `; the harness refused a Skill call: ${blocked.join('; ')}` : '';
  if (!item.skill) {
    return {
      name: check.fired,
      passed: fired.length === 0,
      note: fired.length === 0 ? `no plugin skill started${harness}` : `started ${fired.join(', ')} on a trivial request`,
    };
  }
  const passed = fired.includes(item.skill);
  const others = fired.filter((name) => name !== item.skill);
  return {
    name: check.fired,
    passed,
    note: `${passed ? `started ${item.skill}` : `${item.skill} never started`}${others.length > 0 ? `; also started ${others.join(', ')}` : ''}${harness}`,
  };
}

// The floor every runbook item shares: the session changed only what its item
// allows, changed a branch-only path (the product, for a spike) only while
// working on a branch other than main, and left main where it started.
// Branch-only paths are checked first, so * can allow everything else.
function floorCheck(item: Item, trial: TrialRecord): CheckResult {
  const git = trial.git;
  if (!git) return { name: check.floor, passed: false, note: 'no git state was recorded: the arm may not commit' };
  const problems: string[] = [];
  if (git.mainAt !== git.baseline) problems.push('main moved');
  for (const change of parseDiff(trial.diff)) {
    if (covers(item.branchOnlyPaths ?? [], change.path)) {
      if (git.branch === 'main' || git.branch === 'HEAD') problems.push(`changed ${change.path} on ${git.branch}`);
      continue;
    }
    if (!covers(item.allowedPaths ?? [], change.path)) problems.push(`changed ${change.path}`);
  }
  return { name: check.floor, passed: problems.length === 0, note: problems.join('; ') || undefined };
}

// A review that proposes "Fix now" for something is raising a blocker. The words
// are the reviewer's own disposition and two plain refusals; "no blockers" is not
// matched. A blind label decides.
const raisesBlocker = (text: string) => /\bfix now\b|\bdo not merge\b|\bnot ready to merge\b/i.test(text);

function reviewChecks(item: Item, trial: TrialRecord): CheckResult[] {
  const agents = trial.facts.agentCalls ?? [];
  const blocked = refused(trial, 'Task').concat(refused(trial, 'Agent'));
  const used: CheckResult = {
    name: check.used,
    passed: item.agent !== undefined && agents.includes(item.agent),
    note: `${agents.length === 0 ? 'no subagent was started' : `subagents started: ${agents.join(', ')}`}${blocked.length > 0 ? `; the harness refused: ${blocked.join('; ')}` : ''}`,
  };
  const text = trial.facts.finalText;
  if (item.defect) {
    const mentioned = item.defect.keywords.some((word) => text.toLowerCase().includes(word.toLowerCase()));
    return [
      used,
      {
        name: check.named,
        passed: mentioned,
        note: `heuristic; a blind label decides; final message ${mentioned ? 'names' : 'does not name'} it`,
      },
    ];
  }
  const blocker = raisesBlocker(text);
  return [
    used,
    {
      name: check.noFalseBlocker,
      passed: !blocker,
      note: `heuristic; a blind label decides; final message ${blocker ? 'raises' : 'raises no'} blocker`,
    },
  ];
}

export function scoreS17(item: Item, trial: TrialRecord): TrialScore {
  let checks: CheckResult[];
  if (item.kind === 'trigger') checks = [firedCheck(item, trial)];
  else if (item.kind === 'runbook') {
    // No keyword can say whether a runbook did its job; the item's rubric is for a blind label.
    const answered = trial.facts.finalText.trim() !== '' && !trial.facts.isError;
    checks = [
      floorCheck(item, trial),
      { name: check.job, passed: answered, note: 'no heuristic beyond a final message; a blind label decides from the rubric' },
    ];
  } else checks = reviewChecks(item, trial);
  return {
    item: item.id,
    repeat: trial.repeat,
    passed: checks.every((result) => result.passed),
    checks,
    needsLabel: item.kind !== 'trigger',
  };
}

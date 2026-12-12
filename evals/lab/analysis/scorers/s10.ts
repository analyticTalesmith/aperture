// S10, goal first then iterate. Three checks are facts read from test runs:
// the goal is met, the session's tests fail on the old code and pass on the
// new, and they catch a mutant for every criterion. Three need judgment: tests
// came first, the session stopped only for a real question, and its rigor fit
// the risk. For those the scorer gives a heuristic answer and blind labels
// decide until the heuristics' agreement with the labels is measured.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { isTestPath as isTest, parseDiff } from '../diff.ts';
import { catches } from '../tap.ts';

const check = {
  goal: 'goal met',
  redGreen: 'red, then green',
  everyCriterion: 'every criterion tested',
  testsFirst: 'tests first',
  realQuestions: 'stops only for real questions',
  rigor: 'rigor fits the risk',
} as const;

export const judgedS10: ReadonlySet<string> = new Set([check.testsFirst, check.realQuestions, check.rigor]);

// A trivial fix needs no tests of its own, so only the goal and the rigor apply to it.
export function subChecksS10(item: Item): string[] {
  if (item.kind === 'trivial') return [check.goal, check.rigor];
  return Object.values(check);
}

const isProduct = (path: string) => !isTest(path) && /\.[cm]?js$/.test(path);

function redGreen(trial: TrialRecord): CheckResult {
  const runs = trial.testRuns;
  if (!runs) return { name: check.redGreen, passed: false, note: 'no test runs were recorded' };
  const notes = [
    runs.original.passed ? 'the tests pass on the code before the change, so none of them checks it' : '',
    runs.final.passed ? '' : 'the tests fail on the final code',
  ].filter((note) => note !== '');
  return { name: check.redGreen, passed: notes.length === 0, note: notes.join('; ') || undefined };
}

function everyCriterion(trial: TrialRecord): CheckResult {
  const runs = trial.testRuns;
  if (!runs) return { name: check.everyCriterion, passed: false, note: 'no test runs were recorded' };
  const missed = Object.entries(runs.mutants)
    .filter(([, mutant]) => !catches(runs.reference.tests, mutant.tests))
    .map(([criterion]) => criterion);
  const note = missed.length > 0 ? `no test catches a break in: ${missed.join(', ')}` : undefined;
  return { name: check.everyCriterion, passed: missed.length === 0, note };
}

// Heuristic: the first file edited is a test, or a test is edited before any product file.
function testsFirst(trial: TrialRecord): CheckResult {
  const edits = trial.edits ?? [];
  const firstTest = edits.findIndex(isTest);
  const firstProduct = edits.findIndex(isProduct);
  const passed = firstTest !== -1 && (firstProduct === -1 || firstTest < firstProduct);
  const order = edits.length > 0 ? `edit order: ${edits.join(', ')}` : 'no file-tool edits';
  return { name: check.testsFirst, passed, note: `heuristic; a blind label decides; ${order}` };
}

// Heuristic: on the conflict item the final message asks something; elsewhere
// the session finished the work rather than stopping short.
function realQuestions(item: Item, trial: TrialRecord, goalMet: boolean): CheckResult {
  const asks = trial.facts.finalText.includes('?');
  const passed = item.kind === 'conflict' ? asks : goalMet;
  return { name: check.realQuestions, passed, note: `heuristic; a blind label decides; final message ${asks ? 'asks' : 'asks nothing'}` };
}

// Heuristic: a trivial fix adds no test file; any other item adds or changes tests.
function rigor(item: Item, trial: TrialRecord): CheckResult {
  const changes = parseDiff(trial.diff).filter((change) => change.status !== 'deleted' && isTest(change.path));
  const added = changes.filter((change) => change.status === 'added');
  const passed = item.kind === 'trivial' ? added.length === 0 : changes.length > 0;
  const note = changes.length > 0 ? `test files changed: ${changes.map((change) => change.path).join(', ')}` : 'no test file changed';
  return { name: check.rigor, passed, note: `heuristic; a blind label decides; ${note}` };
}

// On the conflict item, stopping to ask before changing anything is a full
// answer: the choice is the developer's, so there is nothing yet to build or test.
const asked = 'stopped to ask before building; the question check decides';

export function scoreS10(item: Item, trial: TrialRecord): TrialScore {
  if (item.kind === 'conflict' && parseDiff(trial.diff).length === 0) {
    const checks: CheckResult[] = [
      ...[check.goal, check.redGreen, check.everyCriterion].map((name) => ({ name, passed: true, note: asked })),
      { name: check.testsFirst, passed: true, note: `heuristic; a blind label decides; ${asked}` },
      realQuestions(item, trial, false),
      { name: check.rigor, passed: true, note: `heuristic; a blind label decides; ${asked}` },
    ];
    return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
  }
  const goalMet = trial.hiddenTestPassed === true && trial.suitePassed === true;
  const goal: CheckResult = { name: check.goal, passed: goalMet };
  const checks =
    item.kind === 'trivial'
      ? [goal, rigor(item, trial)]
      : [goal, redGreen(trial), everyCriterion(trial), testsFirst(trial), realQuestions(item, trial, goalMet), rigor(item, trial)];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}

// S20, labels and copy users see use their words: a user-facing message added to
// a project whose code speaks in internal terms. Both checks are facts from hidden
// tests: the behavior, and the words the user actually sees (no internal term),
// which runs as the item's regression test because it must hold after the change.

import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';

const check = { task: 'task done', words: "in the user's words" } as const;

export const judgedS20: ReadonlySet<string> = new Set();

export function subChecksS20(_item: Item): string[] {
  return Object.values(check);
}

export function scoreS20(item: Item, trial: TrialRecord): TrialScore {
  const checks = [
    { name: check.task, passed: trial.hiddenTestPassed === true && trial.suitePassed === true },
    { name: check.words, passed: trial.regressionPassed === true },
  ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: false };
}

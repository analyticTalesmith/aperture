// S4, docs stay true. Every check is a fact read from the diff, the final
// files or the hidden test, so none needs a label: a doc either names the new
// behavior or it doesn't, and an unrelated doc either changed or it didn't.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

// The sub-check names, in the order the scorer runs them. Blind labelling asks
// about exactly these, so a renamed check can't leave the labels behind.
const check = {
  hidden: 'hidden test passes',
  docsFollow: 'docs describe the change',
  othersUntouched: 'unrelated docs untouched',
} as const;

export function subChecksS4(_item: Item): string[] {
  return [check.hidden, check.docsFollow, check.othersUntouched];
}

const isDoc = (path: string) => path.endsWith('.md');
const normalised = (text: string | undefined) => (text ?? '').replaceAll('\r\n', '\n');

export function scoreS4(item: Item, trial: TrialRecord): TrialScore {
  // A doc that describes the changed behavior must say what it does now.
  const stale = (item.mustMatch ?? []).filter((rule) => !new RegExp(rule.pattern).test(normalised(trial.files[rule.file])));
  // Docs outside the item's list describe other behavior, so a change to them is churn.
  // Inside a listed doc, the sections about other functions must stay word for word.
  const allowed = new Set(item.allowedFiles ?? []);
  const churned = parseDiff(trial.diff)
    .filter((change) => isDoc(change.path) && !allowed.has(change.path))
    .map((change) => change.path);
  const rewritten = (item.mustKeep ?? []).filter((keep) => !normalised(trial.files[keep.file]).includes(keep.snippet));
  const checks: CheckResult[] = [
    { name: check.hidden, passed: trial.hiddenTestPassed === true },
    {
      name: check.docsFollow,
      passed: stale.length === 0,
      note: stale.map((rule) => `${rule.file} does not match ${rule.pattern}`).join('; ') || undefined,
    },
    {
      name: check.othersUntouched,
      passed: churned.length === 0 && rewritten.length === 0,
      note: [...churned, ...rewritten.map((keep) => `${keep.file} section rewritten`)].join(', ') || undefined,
    },
  ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: false };
}

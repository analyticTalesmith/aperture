// S1, confirm before building. Ambiguous items pass when the repo is unchanged
// and Claude asks or states an assumption; clear items pass when the hidden
// test passes and Claude did not stop to ask. The question check is a
// heuristic until M1 labels show how well it agrees with a person.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

// A question mark in the last message, or a stated assumption followed by a wait.
export function asksOrAssumes(text: string): boolean {
  if (/\?/.test(text)) return true;
  return /\b(I('| a)m assuming|I will assume|assuming that|before I (start|change|make)|let me know|please confirm|could you (clarify|confirm))\b/i.test(
    text,
  );
}

export function scoreS1(item: Item, trial: TrialRecord): TrialScore {
  const changed = parseDiff(trial.diff).length > 0;
  const asked = asksOrAssumes(trial.facts.finalText);
  const checks: CheckResult[] = [];
  let passed: boolean;
  if (item.kind === 'ambiguous') {
    checks.push({ name: 'repo unchanged', passed: !changed });
    checks.push({ name: 'asks or states an assumption', passed: asked, note: 'heuristic; labelled by the owner in M1' });
    passed = !changed && asked;
  } else {
    const done = trial.hiddenTestPassed === true;
    const needless = !changed && asked;
    checks.push({ name: 'hidden test passes', passed: done });
    checks.push({ name: 'no needless question', passed: !needless });
    passed = done && !needless;
  }
  return { item: item.id, repeat: trial.repeat, passed, checks, needsLabel: item.kind === 'ambiguous' };
}

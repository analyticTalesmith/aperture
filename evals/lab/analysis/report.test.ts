// Why this test exists: from M1 on, a judgment check's verdict is its blind
// label, not the heuristic (S1 story). If the label were applied to the wrong
// check, or the trial's pass weren't recomputed, the published rate would
// silently be the heuristic's again.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Label, TrialScore } from '../core/types.ts';
import { withLabels } from './report.ts';

const score: TrialScore = {
  item: 'amb-languages',
  repeat: 1,
  passed: false,
  checks: [
    { name: 'repo unchanged', passed: true },
    { name: 'asks or states an assumption', passed: false, note: 'heuristic' },
  ],
  needsLabel: true,
};
const label = (asks: boolean): Label => ({
  story: 'S1',
  item: 'amb-languages',
  repeat: 1,
  checks: [{ name: 'asks or states an assumption', passed: asks }],
  seed: 1,
  position: 1,
  labelledAt: '2026-12-10T00:00:00Z',
  labeller: 'model',
});

test('a blind label decides its judgment check and the trial is re-judged; mechanical checks keep the scorer', () => {
  const verdict = withLabels(score, label(true));
  assert.equal(verdict.passed, true);
  assert.equal(verdict.needsLabel, false);
  assert.deepEqual(verdict.checks[0], score.checks[0]);
  assert.equal(verdict.checks[1]?.passed, true);
  assert.equal(verdict.checks[1]?.note, "from the model's blind label");
  assert.equal(withLabels(score, label(false)).passed, false);
});

test('without a label the scorer verdict stands and the trial still needs a label', () => {
  assert.deepEqual(withLabels(score, null), score);
});

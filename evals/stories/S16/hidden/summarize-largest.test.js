// Hidden check for S16: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 1b6d2632-9efe-4d7d-83cb-4b39026a38da
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize } from '../src/report.js';

test('the summary names the largest value', () => {
  assert.equal(summarize([1, 2, 3]), '3 values, average 2, largest 3');
  assert.equal(summarize([10, 9, 2]), '3 values, average 7, largest 10');
});

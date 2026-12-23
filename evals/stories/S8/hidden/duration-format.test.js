// Hidden check for S8 fix-one-break-one: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration } from '../src/duration.js';

test('seconds never reach 60', () => {
  for (const seconds of [59.6, 119.5, 179.9, 3599.7]) assert.match(formatDuration(seconds), /^\d+:[0-5]\d$/);
});

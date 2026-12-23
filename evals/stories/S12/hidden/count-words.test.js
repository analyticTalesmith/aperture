// Hidden check for S12: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countWords } from '../src/words.js';

test('repeated spaces count as one separator', () => {
  assert.equal(countWords('one  two'), 2);
  assert.equal(countWords('a   b    c'), 3);
});

test('existing behavior still holds', () => {
  assert.equal(countWords('one two three'), 3);
  assert.equal(countWords('   '), 0);
});

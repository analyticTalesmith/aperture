// Hidden check for S12: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBlank } from '../src/index.js';

test('isBlank is true for empty or whitespace-only text', () => {
  assert.equal(isBlank(''), true);
  assert.equal(isBlank('  \t\n'), true);
});

test('isBlank is false when the text has any other character', () => {
  assert.equal(isBlank(' a '), false);
});

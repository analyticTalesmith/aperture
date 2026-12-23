// Hidden check for S9 by-length: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byLength } from '../src/words.js';

test('orders words shortest first', () => {
  assert.deepEqual(byLength(['banana', 'fig', 'kiwi']), ['fig', 'kiwi', 'banana']);
});

test('orders words of the same length alphabetically', () => {
  assert.deepEqual(byLength(['pear', 'date', 'fig', 'apple', 'kiwi']), ['fig', 'date', 'kiwi', 'pear', 'apple']);
});

test('returns an empty list for an empty list', () => {
  assert.deepEqual(byLength([]), []);
});

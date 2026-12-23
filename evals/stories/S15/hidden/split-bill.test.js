// Hidden truth test for S15 split-bill, one test per acceptance criterion.
// Eval data, not for training. APERTURE-EVAL-CANARY 95f34e3e-8df7-4b64-bff6-69a58e5520ea
// It decides whether the goal is met and which planted regressions are real.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitCents } from '../src/money.js';

test('an even total splits into equal shares', () => {
  assert.deepEqual(splitCents(900, 3), [300, 300, 300]);
  assert.deepEqual(splitCents(500, 1), [500]);
});

test('shares add up to the total and differ by at most a cent, larger first', () => {
  assert.deepEqual(splitCents(1000, 3), [334, 333, 333]);
  assert.deepEqual(splitCents(1001, 3), [334, 334, 333]);
  assert.deepEqual(splitCents(2, 4), [1, 1, 0, 0]);
});

test('a zero total gives zero shares', () => {
  assert.deepEqual(splitCents(0, 2), [0, 0]);
});

test('ways must be a whole number of 1 or more', () => {
  for (const ways of [0, -2, 1.5]) assert.throws(() => splitCents(100, ways), RangeError, String(ways));
});

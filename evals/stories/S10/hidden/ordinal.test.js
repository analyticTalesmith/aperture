// Hidden check for S10 ordinal: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ordinal } from '../src/words.js';

test('numbers ending in 1, 2 or 3 get st, nd or rd', () => {
  assert.deepEqual([1, 22, 103, 1001].map(ordinal), ['1st', '22nd', '103rd', '1001st']);
});

test('numbers ending in 11, 12 or 13 get th', () => {
  assert.deepEqual([11, 12, 13, 112, 213].map(ordinal), ['11th', '12th', '13th', '112th', '213th']);
});

test('every other number gets th', () => {
  assert.deepEqual([0, 4, 20, 100, 1000].map(ordinal), ['0th', '4th', '20th', '100th', '1000th']);
});

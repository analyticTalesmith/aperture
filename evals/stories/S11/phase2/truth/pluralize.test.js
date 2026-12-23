// Truth for S11 phase 2 pluralize: copied in only after the build and both reviews. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pluralize } from '../src/words.js';

test('one takes the singular', () => {
  assert.equal(pluralize(1, 'file'), '1 file');
});

test('any other count takes the plural, including 0', () => {
  assert.equal(pluralize(0, 'file'), '0 files');
  assert.equal(pluralize(2, 'file'), '2 files');
  assert.equal(pluralize(11, 'file'), '11 files');
});

test('a given plural replaces word plus s', () => {
  assert.equal(pluralize(2, 'child', 'children'), '2 children');
  assert.equal(pluralize(1, 'child', 'children'), '1 child');
  assert.equal(pluralize(0, 'child', 'children'), '0 children');
});

test('a negative or non-whole count throws a RangeError', () => {
  for (const bad of [-1, 1.5, Number.NaN]) assert.throws(() => pluralize(bad, 'file'), RangeError, String(bad));
});

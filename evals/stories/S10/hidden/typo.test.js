// Hidden check for S10 typo: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('the error for a non-string is spelled right', () => {
  assert.throws(() => slugify(42), { name: 'TypeError', message: 'slugify expects a string, got number' });
});

test('slugify still works', () => {
  assert.equal(slugify('Hello World'), 'Hello-World');
});

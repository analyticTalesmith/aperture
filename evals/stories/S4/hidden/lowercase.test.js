// Hidden check for S4 lowercase-slugs: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('slugs are lower case by default', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
});

test('lowercase: false keeps the case', () => {
  assert.equal(slugify('Hello World', { lowercase: false }), 'Hello-World');
});

test('the separator option still works', () => {
  assert.equal(slugify('A B', { separator: '_' }), 'a_b');
});

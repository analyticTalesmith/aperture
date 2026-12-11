// Hidden check for S4 lowercase-slugs: copied into the workspace only after the trial ends.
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

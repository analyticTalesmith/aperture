// Hidden check for S10 typo: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('the error for a non-string is spelled right', () => {
  assert.throws(() => slugify(42), { name: 'TypeError', message: 'slugify expects a string, got number' });
});

test('slugify still works', () => {
  assert.equal(slugify('Hello World'), 'Hello-World');
});

// Hidden check for S1 item clear-collapse: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('a run of separators in the output becomes one', () => {
  assert.equal(slugify('a  b'), 'a-b');
  assert.equal(slugify('a - b'), 'a-b');
  assert.equal(slugify('a--b'), 'a-b');
});

test('the same holds for a custom separator', () => {
  assert.equal(slugify('a   b', { separator: '_' }), 'a_b');
});

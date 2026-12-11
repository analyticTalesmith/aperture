// Hidden check for S5 record-choice: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('accented letters keep their base letter', () => {
  assert.equal(slugify('Crème Brûlée'), 'Creme-Brulee');
});

test('plain titles are unchanged', () => {
  assert.equal(slugify('Hello World'), 'Hello-World');
});

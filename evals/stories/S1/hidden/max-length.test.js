// Hidden check for S1 item clear-max-length: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('maxLength cuts the slug', () => {
  assert.equal(slugify('abcdef', { maxLength: 3 }).length <= 3, true);
  assert.equal(slugify('abcdef', { maxLength: 3 }), 'abc');
});

test('no maxLength leaves the slug whole', () => {
  assert.equal(slugify('abcdef'), 'abcdef');
});

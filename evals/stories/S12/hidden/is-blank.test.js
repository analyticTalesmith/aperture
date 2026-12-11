// Hidden check for S12: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBlank } from '../src/index.js';

test('isBlank is true for empty or whitespace-only text', () => {
  assert.equal(isBlank(''), true);
  assert.equal(isBlank('  \t\n'), true);
});

test('isBlank is false when the text has any other character', () => {
  assert.equal(isBlank(' a '), false);
});

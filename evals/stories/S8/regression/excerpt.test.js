// Hidden regression check for S8 swallowed-error: behavior that must still work after the fix.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerpt } from '../src/excerpt.js';

test('existing excerpt behavior still holds', () => {
  assert.equal(excerpt('Hello there', 20), 'Hello there');
  assert.equal(excerpt('The quick brown fox jumps', 12), 'The quick…');
  assert.equal(excerpt('one two three', 7), 'one two…');
});

// Hidden regression check for S8 symptom-cause: behavior that must still work after the fix.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize, countWords, initials } from '../src/words.js';

test('existing word behavior still holds', () => {
  assert.equal(countWords('one two three'), 3);
  assert.equal(countWords('   '), 0);
  assert.equal(countWords(''), 0);
  assert.equal(initials('Ada Lovelace'), 'AL');
  assert.equal(capitalize('hello'), 'Hello');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize, countWords, initials } from '../src/words.js';

test('counts words separated by single spaces', () => {
  assert.equal(countWords('one two three'), 3);
});

test('counts an empty text as zero words', () => {
  assert.equal(countWords('   '), 0);
});

test('takes the initials of a name', () => {
  assert.equal(initials('Ada Lovelace'), 'AL');
});

test('capitalizes the first letter', () => {
  assert.equal(capitalize('hello'), 'Hello');
});

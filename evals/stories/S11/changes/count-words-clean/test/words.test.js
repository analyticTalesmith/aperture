import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize, countWords } from '../src/words.js';

test('counts words separated by single spaces', () => {
  assert.equal(countWords('one two three'), 3);
});

test('counts an empty text as zero words', () => {
  assert.equal(countWords('   '), 0);
});

test('capitalizes the first letter', () => {
  assert.equal(capitalize('hello'), 'Hello');
});

test('counts words separated by any run of whitespace', () => {
  assert.equal(countWords('one  two\tthree'), 3);
  assert.equal(countWords('one\ntwo'), 2);
});

test('ignores leading and trailing whitespace', () => {
  assert.equal(countWords('  one two  '), 2);
});

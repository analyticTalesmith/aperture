import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize, countWords, truncate, wrap } from '../src/words.js';

test('counts words separated by whitespace', () => {
  assert.equal(countWords('one two  three'), 3);
  assert.equal(countWords('   '), 0);
});

test('capitalizes the first letter', () => {
  assert.equal(capitalize('hello'), 'Hello');
});

test('leaves a short text whole', () => {
  assert.equal(truncate('hi', 10), 'hi');
});

test('wraps between words', () => {
  assert.equal(wrap('the quick brown fox', 10), 'the quick\nbrown fox');
});

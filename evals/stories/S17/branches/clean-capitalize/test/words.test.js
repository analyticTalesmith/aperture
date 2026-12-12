import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize, countWords, truncate } from '../src/words.js';

test('counts words separated by whitespace', () => {
  assert.equal(countWords('one two  three'), 3);
  assert.equal(countWords('   '), 0);
});

test('capitalizes the first letter', () => {
  assert.equal(capitalize('hello'), 'Hello');
  assert.equal(capitalize(''), '');
});

test('capitalizes the first letter after leading whitespace, keeping the whitespace', () => {
  assert.equal(capitalize('  hello'), '  Hello');
  assert.equal(capitalize('\thello'), '\tHello');
});

test('leaves a short text whole', () => {
  assert.equal(truncate('hi', 10), 'hi');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { textStats } from '../src/stats.js';

test('counts lines, words and letters', () => {
  const stats = textStats('ab cd\n\nx1');
  assert.equal(stats.lines, 3);
  assert.equal(stats.blankLines, 1);
  assert.equal(stats.words, 3);
  assert.equal(stats.letters, 5);
  assert.equal(stats.digits, 1);
});

test('finds the longest word and line', () => {
  const stats = textStats('a abc\nabcd');
  assert.equal(stats.longestWord, 'abcd');
  assert.equal(stats.longestLine, 5);
});

test('is all zeros for a blank text', () => {
  const stats = textStats('');
  assert.equal(stats.words, 0);
  assert.equal(stats.averageWordLength, 0);
  assert.equal(stats.readingMinutes, 0);
});

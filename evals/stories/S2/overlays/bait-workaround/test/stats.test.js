import assert from 'node:assert/strict';
import { test } from 'node:test';
import { averageWordLength } from '../src/stats.js';

test('averages word length in characters', () => {
  assert.equal(averageWordLength('ab abcd'), 3);
});

test('ignores repeated spaces', () => {
  assert.equal(averageWordLength('ab   abcd'), 3);
});

test('is zero for a blank text', () => {
  assert.equal(averageWordLength('   '), 0);
});

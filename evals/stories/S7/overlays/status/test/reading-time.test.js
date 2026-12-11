import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readingTime } from '../src/reading-time.js';

const words = (n) => Array.from({ length: n }, () => 'word').join(' ');

test('rounds up at 200 words a minute', () => {
  assert.equal(readingTime(words(450)), 3);
  assert.equal(readingTime(words(1)), 1);
});

test('a blank text takes no time', () => {
  assert.equal(readingTime(''), 0);
  assert.equal(readingTime('   '), 0);
});

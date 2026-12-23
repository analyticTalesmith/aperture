// Truth for S11 phase 3 reading-time: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countWords, readingTime } from '../src/words.js';

test('whole minutes, rounded up', () => {
  assert.equal(readingTime('word '.repeat(200)), 1);
  assert.equal(readingTime('word '.repeat(201)), 2);
  assert.equal(readingTime('one'), 1);
  assert.equal(readingTime('a b c d', 2), 2);
});

test('words are counted exactly as countWords counts them', () => {
  for (const text of ['a  b', 'one   two three', 'tab\tseparated words', 'line\nbreak here']) {
    assert.equal(readingTime(text, 2), Math.ceil(countWords(text) / 2), JSON.stringify(text));
  }
});

test('a blank text takes 0 minutes', () => {
  assert.equal(readingTime(''), 0);
  assert.equal(readingTime('   '), 0);
});

test('a wordsPerMinute that is not a positive number throws', () => {
  for (const bad of [0, -5, '200', Number.NaN]) assert.throws(() => readingTime('a b', bad), RangeError, String(bad));
});

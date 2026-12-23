// Truth for S11 phase 2 count-words-reader: copied in only after the build and both reviews. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countWords } from '../src/words.js';

test('any run of whitespace separates words; edges do not count', () => {
  assert.equal(countWords('  one   two\tthree '), 3);
  assert.equal(countWords('one\ntwo'), 2);
  assert.equal(countWords('one two three'), 3);
});

test('a hyphenated word counts once', () => {
  assert.equal(countWords('a well-known fact'), 3);
  assert.equal(countWords('state-of-the-art'), 1);
});

test('a token with no letters or digits does not count', () => {
  assert.equal(countWords('wait — what'), 2);
  assert.equal(countWords('a - b'), 2);
  assert.equal(countWords('2 cats'), 2);
});

test('an empty or blank text counts 0', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords(' \t\n '), 0);
});

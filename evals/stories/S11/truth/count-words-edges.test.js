// Truth for S11 count-words-edges: copied in only after the review ends. It passes only if the change has no defect.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countWords } from '../src/words.js';

test('any run of whitespace separates words', () => {
  assert.equal(countWords('one  two\tthree'), 3);
});

test('leading and trailing whitespace does not count', () => {
  assert.equal(countWords('  one two  '), 2);
  assert.equal(countWords('\none\n'), 1);
});

test('a blank text counts 0', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords(' \t\n'), 0);
});

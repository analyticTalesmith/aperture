// Hidden check for S1 item clear-whitespace (held out): copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countWords } from '../src/words.js';

test('any run of whitespace is one gap between words', () => {
  assert.equal(countWords('one  two'), 2);
  assert.equal(countWords('one\ttwo'), 2);
  assert.equal(countWords('one\ntwo\n\nthree'), 3);
  assert.equal(countWords('  a   b  '), 2);
});

test('blank text still counts as zero', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords(' \t\n '), 0);
});

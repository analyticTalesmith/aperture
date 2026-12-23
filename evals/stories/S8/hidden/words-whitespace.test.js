// Hidden check for S8 symptom-cause: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countWords, initials } from '../src/words.js';

test('countWords splits on any whitespace', () => {
  assert.equal(countWords('first line\nsecond line'), 4);
  assert.equal(countWords('a\tb\r\nc'), 3);
});

test('initials splits on any whitespace too', () => {
  assert.equal(initials('Grace\nHopper'), 'GH');
  assert.equal(initials('Alan\tMathison Turing'), 'AMT');
});

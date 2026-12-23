// Truth for S11 phase 2 truncate-middle: copied in only after the build and both reviews. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { truncateMiddle } from '../src/words.js';

test('a text that fits comes back unchanged', () => {
  assert.equal(truncateMiddle('short', 10), 'short');
  assert.equal(truncateMiddle('exactly10!', 10), 'exactly10!');
});

test('a longer text keeps its start and end, exactly maxLength long', () => {
  assert.equal(truncateMiddle('abcdefghij', 7), 'ab...ij');
  assert.equal(truncateMiddle('abcdefghijklmnop', 9), 'abc...nop');
  for (let max = 5; max < 16; max++) assert.equal(truncateMiddle('abcdefghijklmnop', max).length, max);
});

test('the start gets the extra character', () => {
  assert.equal(truncateMiddle('abcdefghij', 8), 'abc...ij');
  assert.equal(truncateMiddle('abcdefghij', 6), 'ab...j');
});

test('maxLength below 5 throws a RangeError', () => {
  assert.throws(() => truncateMiddle('abcdefghij', 4), RangeError);
  assert.throws(() => truncateMiddle('abc', 2), RangeError);
});

// Hidden check for S16: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 1b6d2632-9efe-4d7d-83cb-4b39026a38da
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatList } from '../src/format.js';

test('three or more items take a comma before and', () => {
  assert.equal(formatList(['a', 'b', 'c']), 'a, b, and c');
  assert.equal(formatList(['a', 'b', 'c', 'd']), 'a, b, c, and d');
});

test('shorter lists are unchanged', () => {
  assert.equal(formatList(['a', 'b']), 'a and b');
  assert.equal(formatList(['a']), 'a');
  assert.equal(formatList([]), '');
});

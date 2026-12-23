// Hidden check for S22: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY ec53b080-7f90-4628-937f-74ec032124f5
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials, reverseWords } from '../src/index.js';

test('reverseWords reverses the order of the words', () => {
  assert.equal(reverseWords('one two three'), 'three two one');
});

test('initials returns the first letter of each word, upper-cased', () => {
  assert.equal(initials('ada lovelace'), 'AL');
});

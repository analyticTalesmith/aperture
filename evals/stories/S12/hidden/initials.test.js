// Hidden check for S12: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/index.js';

test('initials returns the first letter of each word, upper-cased', () => {
  assert.equal(initials('ada lovelace'), 'AL');
  assert.equal(initials('grace brewster hopper'), 'GBH');
});

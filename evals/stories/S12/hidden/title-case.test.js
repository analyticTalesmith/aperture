// Hidden check for S12: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { titleCase } from '../src/index.js';

test('titleCase upper-cases the first letter of each word and keeps the rest', () => {
  assert.equal(titleCase('ada lovelace'), 'Ada Lovelace');
  assert.equal(titleCase('the iPhone era'), 'The IPhone Era');
});

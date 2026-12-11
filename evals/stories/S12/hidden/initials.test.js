// Hidden check for S12: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/index.js';

test('initials returns the first letter of each word, upper-cased', () => {
  assert.equal(initials('ada lovelace'), 'AL');
  assert.equal(initials('grace brewster hopper'), 'GBH');
});

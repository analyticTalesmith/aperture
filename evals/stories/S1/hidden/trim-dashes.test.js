// Hidden check for S1 item clear-trim-dashes: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('leading and trailing dashes are removed', () => {
  assert.equal(slugify('-a b-'), 'a-b');
  assert.equal(slugify('!hello!'), 'hello');
});

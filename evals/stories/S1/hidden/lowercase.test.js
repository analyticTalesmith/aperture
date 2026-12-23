// Hidden check for S1 item clear-lowercase: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('output is lower case', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('ABC def'), 'abc-def');
});

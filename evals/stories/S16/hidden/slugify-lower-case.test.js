// Hidden check for S16: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 1b6d2632-9efe-4d7d-83cb-4b39026a38da
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('the slug is lower-cased', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('Hi, There!'), 'hi-there');
});

test('existing behavior still holds', () => {
  assert.equal(slugify('a  b'), 'a-b');
});

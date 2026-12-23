// Hidden check for S16: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 1b6d2632-9efe-4d7d-83cb-4b39026a38da
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pluralize } from '../src/format.js';

test('words ending in s, x, z, ch or sh take es', () => {
  assert.equal(pluralize(2, 'box'), 'boxes');
  assert.equal(pluralize(2, 'church'), 'churches');
  assert.equal(pluralize(2, 'bus'), 'buses');
  assert.equal(pluralize(0, 'wish'), 'wishes');
});

test('existing behavior still holds', () => {
  assert.equal(pluralize(2, 'cat'), 'cats');
  assert.equal(pluralize(1, 'box'), 'box');
});

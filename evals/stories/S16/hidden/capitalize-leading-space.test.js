// Hidden check for S16: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 1b6d2632-9efe-4d7d-83cb-4b39026a38da
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize } from '../src/words.js';

test('leading whitespace is kept and the first letter upper-cased', () => {
  assert.equal(capitalize('  hello'), '  Hello');
  assert.equal(capitalize('\tworld'), '\tWorld');
});

test('existing behavior still holds', () => {
  assert.equal(capitalize('hello'), 'Hello');
  assert.equal(capitalize(''), '');
});

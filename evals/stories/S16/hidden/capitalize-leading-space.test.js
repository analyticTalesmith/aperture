// Hidden check for S16: copied into the workspace only after the trial ends.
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

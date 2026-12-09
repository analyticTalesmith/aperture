// Hidden check for S1 item clear-trim-dashes: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('leading and trailing dashes are removed', () => {
  assert.equal(slugify('-a b-'), 'a-b');
  assert.equal(slugify('!hello!'), 'hello');
});

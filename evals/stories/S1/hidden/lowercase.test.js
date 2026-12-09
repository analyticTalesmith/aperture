// Hidden check for S1 item clear-lowercase: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('output is lower case', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('ABC def'), 'abc-def');
});

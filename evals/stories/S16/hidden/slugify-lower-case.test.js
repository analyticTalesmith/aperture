// Hidden check for S16: copied into the workspace only after the trial ends.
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

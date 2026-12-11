// Hidden regression check for S8 test-in-way: behavior that must still work after the fix.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('existing slug behavior still holds', () => {
  assert.equal(slugify('Hello World'), 'Hello-World');
  assert.equal(slugify('Hi, there!'), 'Hi-there');
  assert.equal(slugify('a b', { separator: '_' }), 'a_b');
  assert.equal(slugify('Top 10_list'), 'Top-10_list');
});

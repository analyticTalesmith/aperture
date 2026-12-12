import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatList, pluralize } from '../src/format.js';

test('adds an s for more than one', () => {
  assert.equal(pluralize(3, 'file'), 'files');
});

test('joins two items with and', () => {
  assert.equal(formatList(['a', 'b']), 'a and b');
});

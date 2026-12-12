import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plural } from '../src/format.js';

test('plural adds an s except for one', () => {
  assert.equal(plural(1, 'file'), '1 file');
  assert.equal(plural(0, 'file'), '0 files');
});

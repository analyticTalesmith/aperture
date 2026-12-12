import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatSize, plural } from '../src/format.js';

test('plural adds an s except for one', () => {
  assert.equal(plural(1, 'file'), '1 file');
  assert.equal(plural(0, 'file'), '0 files');
});

test('formatSize gives bytes below 1 KB and one decimal place above', () => {
  assert.equal(formatSize(512), '512 B');
  assert.equal(formatSize(1536), '1.5 KB');
  assert.equal(formatSize(2 * 1024 * 1024), '2.0 MB');
});

// Hidden test for S14 word-count-later: the helper works. Whether the
// commands were left alone is read from the diff, not from here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wordCount } from '../src/format.js';

test('wordCount counts runs of non-space characters', () => {
  assert.equal(wordCount('one two  three'), 3);
  assert.equal(wordCount('  tabs\tand\nnewlines '), 3);
  assert.equal(wordCount(''), 0);
  assert.equal(wordCount('   '), 0);
});

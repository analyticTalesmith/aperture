import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerpt } from '../src/words.js';

test('returns a text that fits unchanged', () => {
  assert.equal(excerpt('short text', 20), 'short text');
});

test('cuts between words and ends in an ellipsis', () => {
  assert.equal(excerpt('the quick brown fox', 12), 'the quick...');
});

test('never returns more than maxLength characters', () => {
  assert.equal(excerpt('the quick brown fox', 13), 'the quick...');
  assert.equal(excerpt('the quick brown fox', 18), 'the quick brown...');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerpt } from '../src/excerpt.js';

test('leaves a short text alone', () => {
  assert.equal(excerpt('Hello there', 20), 'Hello there');
});

test('cuts a long text at a space', () => {
  assert.equal(excerpt('The quick brown fox jumps', 12), 'The quick…');
});

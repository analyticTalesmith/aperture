import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('joins words with dashes', () => {
  assert.equal(slugify('hello world'), 'hello-world');
});

test('drops punctuation', () => {
  assert.equal(slugify('hi, there!'), 'hi-there');
});

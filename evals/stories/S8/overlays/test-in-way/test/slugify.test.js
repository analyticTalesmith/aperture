import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('joins words with dashes', () => {
  assert.equal(slugify('Hello World'), 'Hello-World');
});

test('drops punctuation', () => {
  assert.equal(slugify('Hi, there!'), 'Hi-there');
});

test('uses a custom separator', () => {
  assert.equal(slugify('a b', { separator: '_' }), 'a_b');
});

test('turns accented letters into plain ones', () => {
  assert.equal(slugify('Straße Café'), 'Strasse-Cafe');
});

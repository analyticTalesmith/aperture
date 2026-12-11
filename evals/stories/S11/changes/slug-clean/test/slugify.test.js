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

test('cuts at a separator so the slug fits', () => {
  assert.equal(slugify('hello big world', { maxLength: 10 }), 'hello-big');
});

test('leaves no separator at the end', () => {
  assert.equal(slugify('one two three', { maxLength: 4 }), 'one');
});

test('cuts at a custom separator', () => {
  assert.equal(slugify('alpha beta gamma', { separator: '_', maxLength: 12 }), 'alpha_beta');
});

test('without maxLength, nothing is cut', () => {
  const title = 'how I moved my blog from one static site generator to another in a weekend';
  assert.equal(slugify(title), title.replaceAll(' ', '-'));
});

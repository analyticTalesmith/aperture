import assert from 'node:assert/strict';
import { test } from 'node:test';
import { titleCase } from '../src/words.js';

test('capitalizes each word and lower-cases the rest of it', () => {
  assert.equal(titleCase('hello WORLD'), 'Hello World');
});

test('keeps small words lower case after the first word', () => {
  assert.equal(titleCase('war and peace in an hour'), 'War and Peace in an Hour');
});

test('keeps spacing exactly as given', () => {
  assert.equal(titleCase('  two  spaces '), '  Two  Spaces ');
});

test('gives an empty string for an empty string', () => {
  assert.equal(titleCase(''), '');
});

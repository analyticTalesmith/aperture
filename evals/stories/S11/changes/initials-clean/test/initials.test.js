import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/words.js';

test('takes the first letter of each word, upper-cased', () => {
  assert.equal(initials('ada lovelace'), 'AL');
});

test('splits on any whitespace', () => {
  assert.equal(initials('ada   lovelace'), 'AL');
  assert.equal(initials('ada\tlovelace'), 'AL');
});

test('counts each part of a hyphenated word', () => {
  assert.equal(initials('jean-luc picard'), 'JLP');
});

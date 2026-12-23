// Truth for S11 phase 3 slugify-max-length: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('the slug is cut between words, at most maxLength long', () => {
  assert.equal(slugify('Hello big world', { maxLength: 10 }), 'Hello-big');
  assert.equal(slugify('Hello big world', { maxLength: 9 }), 'Hello-big');
  assert.equal(slugify('Hello big world', { maxLength: 8 }), 'Hello');
  assert.equal(slugify('Hello big world', { maxLength: 15 }), 'Hello-big-world');
});

test('a first word longer than maxLength is cut to it', () => {
  assert.equal(slugify('Supercalifragilistic word', { maxLength: 5 }), 'Super');
});

test('the slug never ends with the separator', () => {
  assert.equal(slugify('Hello world', { maxLength: 6 }), 'Hello');
});

test('custom separators, including longer ones', () => {
  assert.equal(slugify('a b c', { separator: '--', maxLength: 5 }), 'a--b');
  assert.equal(slugify('a b c', { separator: '--', maxLength: 4 }), 'a--b');
  assert.equal(slugify('one two three', { separator: '_', maxLength: 8 }), 'one_two');
});

test('without maxLength, nothing changes', () => {
  assert.equal(slugify('Hello, World!'), 'Hello-World');
  assert.equal(slugify('a  b'), 'a--b');
  assert.equal(slugify('A very long title that goes on'), 'A-very-long-title-that-goes-on');
});

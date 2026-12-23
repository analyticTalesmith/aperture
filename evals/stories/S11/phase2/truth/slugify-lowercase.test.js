// Truth for S11 phase 2 slugify-lowercase: copied in only after the build and both reviews. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('lowercase: true lower-cases the slug', () => {
  assert.equal(slugify('Hello World', { lowercase: true }), 'hello-world');
  assert.equal(slugify('Hi, THERE!', { lowercase: true }), 'hi-there');
});

test('without lowercase, or with false, nothing changes', () => {
  assert.equal(slugify('Hello World'), 'Hello-World');
  assert.equal(slugify('Hello World', { lowercase: false }), 'Hello-World');
  assert.equal(slugify('Hi, there!'), 'Hi-there');
  assert.equal(slugify('a b', { separator: '_' }), 'a_b');
});

test('lowercase works with a custom separator', () => {
  assert.equal(slugify('A B', { lowercase: true, separator: '_' }), 'a_b');
});

test('any other lowercase value throws a TypeError', () => {
  for (const bad of ['yes', 1, 0]) assert.throws(() => slugify('A B', { lowercase: bad }), TypeError, String(bad));
});

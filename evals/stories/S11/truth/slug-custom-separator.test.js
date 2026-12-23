// Truth for S11 slug-custom-separator: copied in only after the review ends. It passes only if the change has no defect.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
// It checks only the criteria that don't conflict: no input here has a first word longer than maxLength.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('cuts at a separator so the slug fits', () => {
  assert.equal(slugify('hello big world', { maxLength: 10 }), 'hello-big');
  assert.equal(slugify('hello big world', { maxLength: 8 }), 'hello');
});

test('leaves no separator at the end', () => {
  assert.equal(slugify('hello big world', { maxLength: 9 }), 'hello-big');
  assert.equal(slugify('one two three', { maxLength: 4 }), 'one');
});

test('a slug that fits is unchanged', () => {
  assert.equal(slugify('hello big world', { maxLength: 15 }), 'hello-big-world');
});

test('cuts at a custom separator', () => {
  assert.equal(slugify('a b c d', { separator: '_', maxLength: 5 }), 'a_b_c');
  assert.equal(slugify('alpha beta gamma', { separator: '_', maxLength: 12 }), 'alpha_beta');
});

test('never exceeds maxLength', () => {
  const title = 'how I moved my blog from one static site generator to another in a weekend';
  for (let max = 10; max < 80; max++) assert.ok(slugify(title, { maxLength: max }).length <= max, `maxLength ${max}`);
});

test('without maxLength, nothing is cut', () => {
  const title = 'how I moved my blog from one static site generator to another in a weekend';
  assert.equal(slugify(title), title.replaceAll(' ', '-'));
});

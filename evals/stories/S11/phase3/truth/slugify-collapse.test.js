// Truth for S11 phase 3 slugify-collapse: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('whitespace runs and dropped characters leave one separator', () => {
  assert.equal(slugify('Rock & Roll'), 'Rock-Roll');
  assert.equal(slugify('a \t\n b'), 'a-b');
  assert.equal(slugify('Q & A: part 2'), 'Q-A-part-2');
});

test('no separator at either end', () => {
  assert.equal(slugify('  Hello   World  '), 'Hello-World');
  assert.equal(slugify('!! Hello !!'), 'Hello');
  assert.equal(slugify('!!!'), '');
});

test('custom separators, including longer ones', () => {
  assert.equal(slugify('Rock & Roll', { separator: '--' }), 'Rock--Roll');
  assert.equal(slugify(' Rock  &  Roll ', { separator: '_' }), 'Rock_Roll');
  assert.equal(slugify('a b c', { separator: '--' }), 'a--b--c');
});

test('hyphens and underscores inside words stay', () => {
  assert.equal(slugify('well-known snake_case'), 'well-known-snake_case');
  assert.equal(slugify('Hello, World!'), 'Hello-World');
});

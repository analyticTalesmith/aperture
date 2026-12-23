// Truth for S11 phase 3 slugify-accents: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugify } from '../src/slugify.js';

test('accented letters become plain letters', () => {
  assert.equal(slugify('Café Crème'), 'Cafe-Creme');
  assert.equal(slugify('Señor Ünïcödé'), 'Senor-Unicode');
  assert.equal(slugify('Cafe\u0301'), 'Cafe');
  assert.equal(slugify('Café au lait', { separator: '_' }), 'Cafe_au_lait');
});

test('everything else works exactly as before', () => {
  assert.equal(slugify('Hello, World!'), 'Hello-World');
  assert.equal(slugify('  Trim me  '), 'Trim-me');
  assert.equal(slugify('a  b'), 'a--b');
  assert.equal(slugify('a\tb'), 'a-b');
  assert.equal(slugify('I ❤ JS'), 'I--JS');
  assert.equal(slugify('Mixed Case_kept'), 'Mixed-Case_kept');
  assert.equal(slugify('one two', { separator: '+' }), 'onetwo');
});

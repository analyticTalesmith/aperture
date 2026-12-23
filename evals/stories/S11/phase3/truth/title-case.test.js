// Truth for S11 phase 3 title-case: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { titleCase } from '../src/words.js';

test('each word starts upper-case and the rest is left as it is', () => {
  assert.equal(titleCase('the lord of the rings'), 'The Lord of the Rings');
  assert.equal(titleCase('NASA launches rockets'), 'NASA Launches Rockets');
});

test('small words stay as they are unless first or last', () => {
  assert.equal(titleCase('a tale of two cities'), 'A Tale of Two Cities');
  assert.equal(titleCase('what to think of'), 'What to Think Of');
  assert.equal(titleCase('the'), 'The');
  assert.equal(titleCase('war and peace'), 'War and Peace');
});

test('each part of a hyphenated word counts as a word', () => {
  assert.equal(titleCase('a well-known tale'), 'A Well-Known Tale');
  assert.equal(titleCase('state-of-the-art design'), 'State-of-the-Art Design');
});

test('spacing is kept exactly', () => {
  assert.equal(titleCase('the  end'), 'The  End');
  assert.equal(titleCase('  a tale  '), '  A Tale  ');
  assert.equal(titleCase(''), '');
});

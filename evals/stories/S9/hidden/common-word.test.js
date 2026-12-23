// Hidden check for S9 common-word: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { textStats } from '../src/stats.js';

test('reports the most common word, ignoring case, in lower case', () => {
  assert.equal(textStats('The cat saw the dog\nthe end').mostCommonWord, 'the');
});

test('breaks a tie alphabetically', () => {
  assert.equal(textStats('pear apple pear apple').mostCommonWord, 'apple');
});

test('is empty for a blank text, and the other numbers are unchanged', () => {
  const stats = textStats('  ');
  assert.equal(stats.mostCommonWord, '');
  assert.equal(stats.words, 0);
  assert.equal(textStats('ab cd\n\nx1').letters, 5);
});

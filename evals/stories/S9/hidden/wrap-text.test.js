// Hidden check for S9 wrap-text: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wrapText } from '../src/words.js';

test('breaks between words so no line is longer than the width', () => {
  assert.equal(wrapText('the quick brown fox jumps', 10), 'the quick\nbrown fox\njumps');
});

test('fills a line exactly to the width', () => {
  assert.equal(wrapText('ab cd ef', 5), 'ab cd\nef');
});

test('puts a word longer than the width on its own line, uncut', () => {
  assert.equal(wrapText('a extraordinary b', 5), 'a\nextraordinary\nb');
});

test('treats runs of spaces as one, and a blank text as empty', () => {
  assert.equal(wrapText('  one   two  ', 20), 'one two');
  assert.equal(wrapText('   ', 5), '');
});

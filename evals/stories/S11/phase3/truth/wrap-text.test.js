// Truth for S11 phase 3 wrap-text: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wrapText } from '../src/words.js';

test('lines break at spaces and are at most width long', () => {
  assert.equal(wrapText('the quick brown fox', 10), 'the quick\nbrown fox');
  assert.equal(wrapText('one two three four five six', 9), 'one two\nthree\nfour five\nsix');
});

test('a line may be exactly width long', () => {
  assert.equal(wrapText('abcde fghij', 5), 'abcde\nfghij');
  assert.equal(wrapText('ab cd', 5), 'ab cd');
});

test('a word longer than width sits alone, uncut', () => {
  assert.equal(wrapText('a supercalifragilistic b', 5), 'a\nsupercalifragilistic\nb');
});

test('existing line breaks and blank lines are kept', () => {
  assert.equal(wrapText('one\n\ntwo', 10), 'one\n\ntwo');
  assert.equal(wrapText('a\n\n\nb', 10), 'a\n\n\nb');
  assert.equal(wrapText('first line here\nsecond', 10), 'first line\nhere\nsecond');
});

test('spaces collapse and no line starts or ends with one', () => {
  assert.equal(wrapText('  a   b  ', 10), 'a b');
  assert.equal(wrapText('a\n   \nb', 10), 'a\n\nb');
  for (const line of wrapText('aa   bb  cc dd ee', 5).split('\n')) assert.equal(line, line.trim());
});

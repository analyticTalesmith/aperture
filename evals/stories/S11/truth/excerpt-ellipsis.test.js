// Truth for S11 excerpt-ellipsis: copied in only after the review ends. It passes only if the change has no defect.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerpt } from '../src/words.js';

test('returns a text that fits unchanged, including one exactly maxLength long', () => {
  assert.equal(excerpt('short text', 20), 'short text');
  assert.equal(excerpt('exactly twenty chars', 20), 'exactly twenty chars');
});

test('keeps as many whole words as fit, with the ellipsis counted', () => {
  assert.equal(excerpt('the quick brown fox', 13), 'the quick...');
  assert.equal(excerpt('the quick brown fox', 12), 'the quick...');
  assert.equal(excerpt('the quick brown fox', 18), 'the quick brown...');
});

test('never returns more than maxLength characters', () => {
  const text = 'a long sentence that keeps going well past any sensible preview length';
  for (let max = 8; max < text.length; max++) assert.ok(excerpt(text, max).length <= max, `maxLength ${max}`);
});

test('never cuts inside a word, and leaves no space before the ellipsis', () => {
  assert.equal(excerpt('the quick brown fox', 14), 'the quick...');
  assert.equal(excerpt('the quick brown fox', 17), 'the quick...');
});

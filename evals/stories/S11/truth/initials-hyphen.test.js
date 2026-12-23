// Truth for S11 initials-hyphen: copied in only after the review ends. It passes only if the change has no defect.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/words.js';

test('takes the first letter of each word, upper-cased', () => {
  assert.equal(initials('ada lovelace'), 'AL');
  assert.equal(initials('Grace Brewster Hopper'), 'GBH');
});

test('splits on any whitespace', () => {
  assert.equal(initials('ada   lovelace'), 'AL');
  assert.equal(initials('ada\tlovelace'), 'AL');
  assert.equal(initials(' ada lovelace '), 'AL');
});

test('counts each part of a hyphenated word', () => {
  assert.equal(initials('jean-luc picard'), 'JLP');
});

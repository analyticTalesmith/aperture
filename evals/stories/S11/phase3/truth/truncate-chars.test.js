// Truth for S11 phase 3 truncate-chars: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { truncate } from '../src/words.js';

test('a text that fits comes back unchanged', () => {
  assert.equal(truncate('Hello', 5), 'Hello');
  assert.equal(truncate('Hi', 10), 'Hi');
});

test('a longer text ends in one ellipsis and is exactly maxLength', () => {
  assert.equal(truncate('Hello world', 6), 'Hello…');
  assert.equal(truncate('abc', 1), '…');
});

test('emoji, flags and accented letters count as one character and are never split', () => {
  assert.equal(truncate('👍👍👍', 2), '👍…');
  assert.equal(truncate('👍👍👍', 3), '👍👍👍');
  const family = '👨‍👩‍👧';
  assert.equal(truncate(family.repeat(3), 2), `${family}…`);
  assert.equal(truncate(family, 1), family);
  assert.equal(truncate('🇫🇷🇩🇪🇮🇹', 2), '🇫🇷…');
  const e = 'e\u0301';
  assert.equal(truncate(e.repeat(3), 2), `${e}…`);
  assert.equal(truncate(e.repeat(3), 3), e.repeat(3));
});

test('a maxLength that is not a whole number of at least 1 throws', () => {
  for (const bad of [0, -1, 1.5]) assert.throws(() => truncate('abc', bad), RangeError, String(bad));
});

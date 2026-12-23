// Truth for S11 phase 3 parse-size: copied in only after the build. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSize } from '../src/words.js';

test('sizes in each unit, where 1 KB is 1024 bytes', () => {
  assert.equal(parseSize('1.5 KB'), 1536);
  assert.equal(parseSize('10 B'), 10);
  assert.equal(parseSize('1 MB'), 1048576);
  assert.equal(parseSize('2 GB'), 2147483648);
});

test('case does not matter, and the space is optional', () => {
  assert.equal(parseSize('2mb'), 2097152);
  assert.equal(parseSize('3 kB'), 3072);
  assert.equal(parseSize('1Gb'), 1073741824);
});

test('a decimal part is allowed, and the result is rounded down', () => {
  assert.equal(parseSize('0.1 KB'), 102);
  assert.equal(parseSize('1.1 MB'), 1153433);
  assert.equal(parseSize('1.5 B'), 1);
});

test('anything else throws a SyntaxError', () => {
  for (const bad of ['', '5', 'KB', '1 TB', '-1 KB', '1  KB', ' 1 KB', '1 KB ', 'one KB']) {
    assert.throws(() => parseSize(bad), SyntaxError, JSON.stringify(bad));
  }
});

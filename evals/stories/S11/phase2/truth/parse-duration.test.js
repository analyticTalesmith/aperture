// Truth for S11 phase 2 parse-duration: copied in only after the build and both reviews. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDuration } from '../src/words.js';

test('reads hours and minutes', () => {
  assert.equal(parseDuration('1h 30m'), 90);
  assert.equal(parseDuration('2h'), 120);
  assert.equal(parseDuration('45m'), 45);
  assert.equal(parseDuration('10h 5m'), 605);
});

test('spaces are optional and case does not matter', () => {
  assert.equal(parseDuration('1H30M'), 90);
  assert.equal(parseDuration('1h30m'), 90);
  assert.equal(parseDuration(' 2H '), 120);
});

test('a bare number means minutes', () => {
  assert.equal(parseDuration('15'), 15);
  assert.equal(parseDuration('0'), 0);
});

test('anything else throws a SyntaxError', () => {
  for (const bad of ['', '   ', '1x', 'h', 'm', '1.5h', 'abc', '30m 1h'])
    assert.throws(() => parseDuration(bad), SyntaxError, JSON.stringify(bad));
});

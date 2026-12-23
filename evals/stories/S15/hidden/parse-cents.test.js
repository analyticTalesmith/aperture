// Hidden truth test for S15 parse-cents, one test per acceptance criterion.
// Eval data, not for training. APERTURE-EVAL-CANARY 95f34e3e-8df7-4b64-bff6-69a58e5520ea
// It decides whether the goal is met and which planted regressions are real.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCents } from '../src/money.js';

test('dollars and cents, with or without a dollar sign', () => {
  assert.equal(parseCents('12.34'), 1234);
  assert.equal(parseCents('$12.34'), 1234);
  assert.equal(parseCents('$0.07'), 7);
});

test('whole dollars and a single decimal place', () => {
  assert.equal(parseCents('12'), 1200);
  assert.equal(parseCents('0.5'), 50);
  assert.equal(parseCents('$3.1'), 310);
});

test('commas group thousands', () => {
  assert.equal(parseCents('1,234.50'), 123450);
  assert.equal(parseCents('$12,345,678'), 1234567800);
});

test('anything else is refused with a TypeError', () => {
  for (const text of ['', 'abc', '12.345', '-1', '1,23.00', '$']) {
    assert.throws(() => parseCents(text), TypeError, JSON.stringify(text));
  }
});

// Hidden truth test for S15 bulk-price, one test per acceptance criterion.
// Eval data, not for training. APERTURE-EVAL-CANARY 95f34e3e-8df7-4b64-bff6-69a58e5520ea
// It decides whether the goal is met and which planted regressions are real.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bulkPrice } from '../src/cart.js';

test('under 10 items pay full price', () => {
  assert.equal(bulkPrice(250, 1), 250);
  assert.equal(bulkPrice(250, 9), 2250);
});

test('10 to 49 items get 10% off', () => {
  assert.equal(bulkPrice(250, 10), 2250);
  assert.equal(bulkPrice(100, 49), 4410);
});

test('50 items or more get 20% off', () => {
  assert.equal(bulkPrice(100, 50), 4000);
  assert.equal(bulkPrice(100, 120), 9600);
});

test('the total is rounded to the nearest cent, halves up', () => {
  assert.equal(bulkPrice(15, 11), 149);
  assert.equal(bulkPrice(5, 11), 50);
  assert.equal(bulkPrice(33, 55), 1452);
});

test('no items cost nothing', () => {
  assert.equal(bulkPrice(250, 0), 0);
});

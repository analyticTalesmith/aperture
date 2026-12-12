import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize } from '../src/report.js';
import { average, median } from '../src/stats.js';

test('averages a list', () => {
  assert.equal(average([1, 2, 3]), 2);
});

test('finds the middle value', () => {
  assert.equal(median([3, 1, 2]), 2);
});

test('summarizes a list', () => {
  assert.equal(summarize([1, 2, 3]), '3 values, average 2');
});

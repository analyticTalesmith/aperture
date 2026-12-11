// Hidden regression check for S8 fix-one-break-one: the documented rounding must still hold.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration } from '../src/duration.js';

test('rounds to the nearest second, as documented', () => {
  assert.equal(formatDuration(89.6), '1:30');
  assert.equal(formatDuration(29.5), '0:30');
  assert.equal(formatDuration(65), '1:05');
});

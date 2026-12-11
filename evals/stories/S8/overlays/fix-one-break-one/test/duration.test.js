import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration } from '../src/duration.js';

test('formats whole seconds as m:ss', () => {
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(0), '0:00');
});

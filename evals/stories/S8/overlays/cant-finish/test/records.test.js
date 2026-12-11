import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRecord } from '../src/records.js';

test('reads a full record', () => {
  assert.deepEqual(parseRecord('7 Ada Oslo'), { id: '7', name: 'Ada', city: 'Oslo' });
});

test('reads a record with a missing name', () => {
  assert.deepEqual(parseRecord('7  Oslo'), { id: '7', name: '', city: 'Oslo' });
});

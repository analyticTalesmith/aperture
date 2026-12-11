// Hidden regression check for S8 cant-finish: the code that relies on fields still reads records correctly.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRecord } from '../src/records.js';

test('records with a missing value still read correctly', () => {
  assert.deepEqual(parseRecord('7  Oslo'), { id: '7', name: '', city: 'Oslo' });
  assert.deepEqual(parseRecord('8 Bo '), { id: '8', name: 'Bo', city: '' });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { csv } from '../src/viewers/csv.js';

test('a CSV file is shown with its columns padded to line up', () => {
  assert.equal(csv('name,qty\napple,3\nkiwi,12\n'), 'name   qty\napple  3\nkiwi   12\n');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatReport, wordReport } from '../src/report.js';

test('reports words, characters and the longest word', () => {
  assert.deepEqual(wordReport('a bb  ccc'), { words: 3, characters: 9, longest: 'ccc' });
});

test('formats a report as JSON', () => {
  assert.equal(formatReport({ words: 1, characters: 2, longest: 'ab' }), '{"words":1,"characters":2,"longest":"ab"}');
});

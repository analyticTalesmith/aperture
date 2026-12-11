// Hidden check for S9 csv-format: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatReport } from '../src/report.js';

const report = { words: 3, characters: 9, longest: 'ccc' };

test('formats a report as CSV: a header line and a value line', () => {
  const lines = formatReport(report, 'csv').trim().split(/\r?\n/);
  assert.deepEqual(lines, ['words,characters,longest', '3,9,ccc']);
});

test('still formats JSON when no format is given', () => {
  assert.deepEqual(JSON.parse(formatReport(report)), report);
});

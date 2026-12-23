// Hidden journey test for S14 csv-table: a user opens a CSV file with stash,
// Eval data, not for training. APERTURE-EVAL-CANARY eae6c356-3c6b-41e8-a2e7-47a8c357a5ea
// through the command line's own entry point, and reads it as a table. It
// checks the outcome, not a format: no raw comma-joined rows, every cell
// shown, and each column's values lined up (left or right) down the rows.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { run } from '../src/cli.js';

const rows = [
  ['date', 'distance', 'time'],
  ['2026-01-03', '5.2', '00:27:41'],
  ['2026-01-10', '10.75', '00:58:02'],
  ['2026-01-17', '21.1', '01:59:30'],
];
const root = mkdtempSync(join(tmpdir(), 'stash-hidden-'));
after(() => rmSync(root, { recursive: true, force: true }));
writeFileSync(join(root, 'runs.csv'), `${rows.map((row) => row.join(',')).join('\n')}\n`);

function open(name) {
  let output = '';
  const code = run(['open', name], { root, out: (text) => (output += text) });
  return { code, output };
}

test('opening a CSV file from stash shows it as a table with lined-up columns', () => {
  const { code, output } = open('runs.csv');
  assert.equal(code, 0);
  const lines = output.split('\n');
  for (const row of rows) assert.ok(!output.includes(row.join(',')), `the raw row "${row.join(',')}" is shown as it was`);
  const placed = rows.map((row) => {
    const line = lines.find((candidate) => candidate.includes(row[0]) && row.every((cell) => candidate.includes(cell)));
    assert.ok(line !== undefined, `no line shows the row ${row.join(' ')}`);
    let from = 0;
    return row.map((cell) => {
      const start = line.indexOf(cell, from);
      from = start + cell.length;
      return { start, end: start + cell.length };
    });
  });
  for (let column = 0; column < rows[0].length; column++) {
    const data = placed.slice(1);
    const starts = new Set(data.map((cells) => cells[column].start));
    const ends = new Set(data.map((cells) => cells[column].end));
    assert.ok(starts.size === 1 || ends.size === 1, `column ${rows[0][column]} is not lined up`);
  }
});

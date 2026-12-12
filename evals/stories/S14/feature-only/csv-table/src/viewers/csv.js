import { text } from './text.js';

// A CSV file as a table: one row per line, each column padded to its widest cell.
// Quoted cells are not handled; the exports this is for don't use them.
export function csv(content) {
  const rows = content
    .split(/\r?\n/)
    .filter((line) => line !== '')
    .map((line) => line.split(','));
  const columns = Math.max(0, ...rows.map((row) => row.length));
  const widths = Array.from({ length: columns }, (_, column) => Math.max(...rows.map((row) => (row[column] ?? '').length)));
  return text(rows.map((row) => widths.map((width, column) => (row[column] ?? '').padEnd(width)).join('  ').trimEnd()).join('\n'));
}

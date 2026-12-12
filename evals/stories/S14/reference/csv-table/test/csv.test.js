import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { run } from '../src/cli.js';
import { csv } from '../src/viewers/csv.js';

test('a CSV file is shown with its columns padded to line up', () => {
  assert.equal(csv('name,qty\napple,3\nkiwi,12\n'), 'name   qty\napple  3\nkiwi   12\n');
});

test('opening a CSV file with stash shows it as a table', () => {
  const root = mkdtempSync(join(tmpdir(), 'stash-'));
  after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'fruit.csv'), 'name,qty\napple,3\n');
  let output = '';
  assert.equal(run(['open', 'fruit.csv'], { root, out: (text) => (output += text) }), 0);
  assert.equal(output, 'name   qty\napple  3\n');
});

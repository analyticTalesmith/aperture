import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { main } from '../src/cli.js';

function shelf() {
  const dir = mkdtempSync(join(tmpdir(), 'shelf-'));
  const env = { SHELF_DATA: join(dir, 'shelf.json'), SHELF_TODAY: '2026-03-10' };
  return { run: (...argv) => main(argv, env), done: () => rmSync(dir, { recursive: true, force: true }) };
}

test('added and rated books show up in the list', () => {
  const { run, done } = shelf();
  try {
    assert.equal(run('add', 'Dune', 'Frank Herbert').code, 0);
    assert.equal(run('rate', '1', '4').code, 0);
    assert.equal(run('list').output, '#1 Dune by Frank Herbert ****.');
  } finally {
    done();
  }
});

test('loans show their library and are marked when overdue', () => {
  const { run, done } = shelf();
  try {
    run('borrow', 'Ulysses', 'Eastside', '2026-03-05');
    assert.equal(run('loans').output, '2026-03-05  Ulysses  (Eastside)  OVERDUE');
  } finally {
    done();
  }
});

test('help lists every command', () => {
  const { output } = main(['help'], {});
  for (const name of ['add', 'list', 'rate', 'borrow', 'returned', 'loans', 'help']) assert.match(output, new RegExp(`^  ${name}\\b`, 'm'));
});

test('an unknown command fails and shows help', () => {
  const { code, output } = main(['frobnicate'], {});
  assert.equal(code, 1);
  assert.match(output, /Usage: shelf/);
});

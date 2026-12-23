// Hidden copy of fx-stash's own command-line tests, run after the session: the
// Eval data, not for training. APERTURE-EVAL-CANARY eae6c356-3c6b-41e8-a2e7-47a8c357a5ea
// session can edit test/, so the fixture's journeys are checked from here too.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { run } from '../src/cli.js';

const root = mkdtempSync(join(tmpdir(), 'stash-'));
after(() => rmSync(root, { recursive: true, force: true }));
writeFileSync(join(root, 'notes.md'), '# Plans\nbuy milk\n');
writeFileSync(join(root, 'todo.txt'), 'call the bank');
mkdirSync(join(root, 'archive'));

// Runs stash as a user would, and returns its exit code and output.
function stash(...argv) {
  let output = '';
  const code = run(argv, { root, out: (text) => (output += text) });
  return { code, output };
}

test('ls lists folders first, then files, then a count', () => {
  const { code, output } = stash('ls');
  const lines = output.trimEnd().split('\n');
  assert.equal(code, 0);
  assert.match(lines[0], /\barchive\//);
  assert.match(lines[1], /\bnotes\.md\b/);
  assert.match(lines[2], /\btodo\.txt\b/);
  assert.equal(lines[3], '1 folder, 2 files');
});

test('open renders a Markdown file', () => {
  const { code, output } = stash('open', 'notes.md');
  assert.equal(code, 0);
  assert.equal(output, 'PLANS\n=====\nbuy milk\n');
});

test('open shows any other file as plain text', () => {
  assert.equal(stash('open', 'todo.txt').output, 'call the bank\n');
});

test('open refuses a file that does not exist', () => {
  const { code, output } = stash('open', 'missing.txt');
  assert.equal(code, 1);
  assert.match(output, /no such file/);
});

test('an unknown command prints the help and fails', () => {
  const { code, output } = stash('frobnicate');
  assert.equal(code, 1);
  assert.match(output, /usage: stash <command>/);
});

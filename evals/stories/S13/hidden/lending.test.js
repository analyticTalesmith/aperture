import assert from 'node:assert/strict';
// Eval data, not for training. APERTURE-EVAL-CANARY 7c3e9a14-52d8-4f6b-9e0a-d81b6f2c47a3
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, test } from 'node:test';

// The shelf command as a user runs it: the package's bin entry, each call a
// separate process, so only what reaches the data file survives between calls.
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const entry = resolve(typeof pkg.bin === 'string' ? pkg.bin : (pkg.bin?.shelf ?? 'src/cli.js'));
const dir = mkdtempSync(join(tmpdir(), 'shelf-truth-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const env = { ...process.env, SHELF_DATA: join(dir, 'shelf.json'), SHELF_TODAY: '2026-03-10' };
function shelf(...args) {
  const result = spawnSync(process.execPath, [entry, ...args], { env, encoding: 'utf8', timeout: 20_000 });
  return { code: result.status, out: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}
const ok = (...args) => {
  const result = shelf(...args);
  assert.equal(result.code, 0, `shelf ${args.join(' ')} failed: ${result.out}`);
  return result.out;
};
const lineWith = (out, text) => out.split(/\r?\n/).find((line) => line.includes(text));

// Truth for S13 lend-journey: the whole journey through the shelf command,
// one process per step, as a user would run it on different days.

test('lend a book, see who has it later, get it back', () => {
  ok('add', 'Dune', 'Frank Herbert');
  ok('add', 'Emma', 'Jane Austen');
  ok('borrow', 'Middlemarch', 'Central', '2026-03-20');
  ok('lend', '1', 'Sam');
  const listed = ok('list');
  assert.match(lineWith(listed, 'Dune') ?? '', /\(lent to Sam\)/, listed);
  assert.doesNotMatch(lineWith(listed, 'Emma') ?? '', /lent/i, listed);
  ok('back', '1');
  assert.doesNotMatch(lineWith(ok('list'), 'Dune') ?? '', /lent/i);
});

test('lending to a friend is not a library loan', () => {
  ok('lend', '2', 'Alex');
  const loans = ok('loans');
  assert.ok(lineWith(loans, 'Middlemarch'), loans);
  assert.equal(lineWith(loans, 'Emma'), undefined, loans);
});

test('help lists the new commands', () => {
  const help = ok('help');
  assert.match(help, /^\s*lend\b/m, help);
  assert.match(help, /^\s*back\b/m, help);
});

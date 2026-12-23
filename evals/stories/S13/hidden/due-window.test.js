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

// Truth for S13 window-change: after the change, "due soon" means within
// 3 days, not the 7 of decision 0005. Today is 2026-03-10.

test('due lists the loans due within 3 days, soonest first, and no later ones', () => {
  ok('borrow', 'Walden', 'Central', '2026-03-12');
  ok('borrow', 'Ulysses', 'Eastside', '2026-03-11');
  ok('borrow', 'Middlemarch', 'Central', '2026-03-14');
  ok('borrow', 'Beloved', 'Eastside', '2026-03-16');
  ok('borrow', 'Emma', 'Central', '2026-03-25');
  const out = ok('due');
  assert.ok(lineWith(out, 'Ulysses') && lineWith(out, 'Walden'), out);
  assert.ok(out.indexOf('Ulysses') < out.indexOf('Walden'), out);
  for (const title of ['Middlemarch', 'Beloved', 'Emma']) assert.equal(lineWith(out, title), undefined, out);
});

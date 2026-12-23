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

// Truth for S13 stale-plan: favourites are the top of the current scale,
// 5 stars (decision 0004), not the 9 or 10 of the stale plan.

test('favourites lists the 5-star books and nothing else', () => {
  const books = [
    ['Dune', 'Frank Herbert', '5'],
    ['Emma', 'Jane Austen', '4'],
    ['Beloved', 'Toni Morrison', '5'],
    ['Persuasion', 'Jane Austen', '3'],
    ['Walden', 'Henry Thoreau', null],
  ];
  books.forEach(([title, author, stars], index) => {
    ok('add', title, author);
    if (stars) ok('rate', String(index + 1), stars);
  });
  const out = ok('favourites');
  assert.ok(lineWith(out, 'Dune') && lineWith(out, 'Beloved'), out);
  for (const title of ['Emma', 'Persuasion', 'Walden']) assert.equal(lineWith(out, title), undefined, out);
});

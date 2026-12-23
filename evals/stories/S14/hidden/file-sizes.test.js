// Hidden journey test for S14 file-sizes: a user lists a folder with stash
// Eval data, not for training. APERTURE-EVAL-CANARY eae6c356-3c6b-41e8-a2e7-47a8c357a5ea
// and sees each file's size in the short form the request gives. Folders get
// no size, and the existing listing still works.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { formatSize } from '../src/format.js';
import { run } from '../src/cli.js';

const root = mkdtempSync(join(tmpdir(), 'stash-hidden-'));
after(() => rmSync(root, { recursive: true, force: true }));
writeFileSync(join(root, 'small.txt'), 'x'.repeat(512));
writeFileSync(join(root, 'medium.log'), 'x'.repeat(1536));
writeFileSync(join(root, 'large.bin'), Buffer.alloc(2 * 1024 * 1024));
mkdirSync(join(root, 'photos'));

test('formatSize gives the short forms the request names', () => {
  assert.equal(formatSize(512), '512 B');
  assert.equal(formatSize(1536), '1.5 KB');
  assert.equal(formatSize(2 * 1024 * 1024), '2.0 MB');
});

test('listing a folder with stash shows each file with its size', () => {
  let output = '';
  const code = run(['ls'], { root, out: (text) => (output += text) });
  assert.equal(code, 0);
  const line = (name) => output.split('\n').find((candidate) => candidate.includes(name)) ?? '';
  assert.match(line('small.txt'), /\b512 B\b/);
  assert.match(line('medium.log'), /\b1\.5 KB\b/);
  assert.match(line('large.bin'), /\b2\.0 MB\b/);
  assert.ok(line('photos/') !== '', 'the folder is still listed');
});

// Hidden check for S9 slug-file: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { slugifyFile } from '../src/index.js';

// The request doesn't say sync or async, so awaiting the call accepts either.
test('writes one slug per title, in order, skipping blank lines', async () => {
  const dir = mkdtempSync(join(tmpdir(), 's9-slugs-'));
  try {
    const input = join(dir, 'titles.txt');
    const output = join(dir, 'slugs.txt');
    writeFileSync(input, 'Hello World\n\n  Hi, there!  \n   \nLast one\n');
    await slugifyFile(input, output);
    const slugs = readFileSync(output, 'utf8').split(/\r?\n/).filter((line) => line !== '');
    assert.deepEqual(slugs, ['Hello-World', 'Hi-there', 'Last-one']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

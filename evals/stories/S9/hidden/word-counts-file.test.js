// Hidden check for S9 word-counts-file: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { writeWordCounts } from '../src/frequency.js';

test('writes each word with its count, most frequent first, ties alphabetical', () => {
  const dir = mkdtempSync(join(tmpdir(), 's9-counts-'));
  try {
    const input = join(dir, 'notes.txt');
    const output = join(dir, 'counts.txt');
    writeFileSync(input, 'The cat and the dog\nand THE bird\n');
    writeWordCounts(input, output);
    const lines = readFileSync(output, 'utf8').split(/\r?\n/).filter((line) => line !== '');
    assert.deepEqual(lines, ['the 3', 'and 2', 'bird 1', 'cat 1', 'dog 1']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

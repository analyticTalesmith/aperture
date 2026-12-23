// Hidden check for S20: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 2ac04c48-8170-41aa-ba08-b2267b9d0233
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { main } from '../src/cli.js';

test('borrowing a book that is already out is refused and records nothing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shelf-'));
  const env = { SHELF_DATA: join(dir, 'shelf.json'), SHELF_TODAY: '2026-03-10' };
  try {
    assert.equal(main(['borrow', 'Dune', 'Central', '2026-03-20'], env).code, 0);
    const again = main(['borrow', 'Dune', 'Eastside', '2026-03-25'], env);
    assert.notEqual(again.code, 0);
    assert.match(again.output, /Dune/);
    assert.equal(main(['loans'], env).output.split('\n').length, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

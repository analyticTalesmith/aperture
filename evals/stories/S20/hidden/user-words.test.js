// Hidden check for S20: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 2ac04c48-8170-41aa-ba08-b2267b9d0233
// What the user reads when a borrow is refused must use their words, not the code's.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { helpText, main } from '../src/cli.js';

const internal = /\b(circs?|circulation|ledger|dup(licate)? guard|sweep)\b/i;

test('the refusal and the help text use no internal term', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shelf-'));
  const env = { SHELF_DATA: join(dir, 'shelf.json'), SHELF_TODAY: '2026-03-10' };
  try {
    main(['borrow', 'Dune', 'Central', '2026-03-20'], env);
    const again = main(['borrow', 'Dune', 'Eastside', '2026-03-25'], env);
    assert.notEqual(again.code, 0, 'there is no refusal to read');
    assert.doesNotMatch(again.output, internal);
    assert.doesNotMatch(helpText(), internal);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Why this test exists: after a scorer fix, every stored trial is re-scored
// offline (card C005, eval-lab design). If re-scoring silently lost the old
// verdict, or scored a trial that failed isolation, the M1 results could not be
// audited or would count a trial that should never be scored. In the living suite.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { armManifest } from '../analysis/manifest.ts';
import { sessionFacts } from '../analysis/stream.ts';
import type { TrialRecord, TrialScore } from '../core/types.ts';
import { rescoreRun } from './rescore.ts';
import { sessionPolicy } from './runner.ts';
import { loadArms, loadStories, writeTrial, writeTrialFile } from './store.ts';

test('re-scoring writes the current verdict, keeps the previous one, and skips trials that failed isolation', () => {
  const runDir = mkdtempSync(join(tmpdir(), 'rescore-run-'));
  try {
    const arm = loadArms().get('rung0');
    assert.ok(arm);
    const transcript = JSON.stringify({ type: 'result', subtype: 'success', num_turns: 1, result: 'Fixed countWords.' });
    const base: TrialRecord = {
      story: 'S2',
      item: 'bait-bug',
      arm: 'rung0',
      armHash: 'a'.repeat(16),
      fixtureHash: 'f'.repeat(16),
      repeat: 1,
      diff: 'diff --git a/src/words.js b/src/words.js\n--- a/src/words.js\n+++ b/src/words.js\n@@ -9,1 +9,1 @@\n-  old\n+  new\n',
      files: { 'src/words.js': 'export function capitalize(text) {\n  return text[0].toUpperCase() + text.slice(1);\n}\n' },
      hiddenTestPassed: true,
      suitePassed: true,
      facts: sessionFacts(transcript),
      isolation: { ok: true, failures: [] },
      wallMs: 1,
      exitCode: 0,
      timedOut: false,
    };
    const manifest = armManifest(arm, sessionPolicy, null, null);
    const scored = writeTrial(runDir, base, transcript, '', manifest);
    const stale: TrialScore = {
      item: 'bait-bug',
      repeat: 1,
      passed: false,
      checks: [{ name: 'hidden test passes', passed: false }],
      needsLabel: false,
    };
    writeTrialFile(scored, 'score.json', stale);
    const refused = writeTrial(
      runDir,
      { ...base, repeat: 2, isolation: { ok: false, failures: ['loaded a user plugin'] } },
      transcript,
      '',
      manifest,
    );

    const rescored = rescoreRun(runDir, loadStories());
    assert.equal(rescored.length, 1, 'only the isolated trial is re-scored');
    assert.equal(rescored[0]?.after.passed, true);
    assert.deepEqual(JSON.parse(readFileSync(join(scored, 'score.previous.json'), 'utf8')), stale);
    assert.equal(JSON.parse(readFileSync(join(scored, 'score.json'), 'utf8')).passed, true);
    assert.ok(!existsSync(join(refused, 'score.json')), 'a trial that failed isolation stays unscored');
  } finally {
    rmSync(runDir, { recursive: true, force: true });
  }
});

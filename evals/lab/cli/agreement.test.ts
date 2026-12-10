// Why this test exists: the agreement command shows the scorer's verdicts, so
// run too early it would end blind labelling for the trials still to label. And
// each classified disagreement feeds the M1 close, so it must be stored valid
// and never asked twice. These drive the whole command on planted run folders
// with a scripted person. They are in the living suite.

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { validate } from '../analysis/schema.ts';
import type { Label, TrialScore } from '../core/types.ts';
import { writeTrialFile } from '../io/store.ts';
import { agreementRun, type Terminal } from './agreement.ts';

const schema = JSON.parse(readFileSync(join('evals', 'schemas', 'disagreement.schema.json'), 'utf8')) as Record<string, unknown>;

type Planted = { name: string; scorer: boolean; label?: boolean };

function plantRun(trials: Planted[]): string {
  const runDir = mkdtempSync(join(tmpdir(), 'agreement-run-'));
  for (const [index, planted] of trials.entries()) {
    const dir = join(runDir, planted.name);
    mkdirSync(dir);
    writeTrialFile(dir, 'meta.json', { story: 'S1', item: planted.name, repeat: 1, isolation: { ok: true, failures: [] } });
    const score: TrialScore = {
      item: planted.name,
      repeat: 1,
      passed: planted.scorer,
      checks: [{ name: 'repo unchanged', passed: planted.scorer }],
      needsLabel: false,
    };
    writeTrialFile(dir, 'score.json', score);
    if (planted.label === undefined) continue;
    const label: Label = {
      story: 'S1',
      item: planted.name,
      repeat: 1,
      checks: [{ name: 'repo unchanged', passed: planted.label }],
      seed: 7,
      position: index + 1,
      labelledAt: '2026-12-09T00:00:00Z',
      labeller: 'owner',
    };
    writeTrialFile(dir, 'label.json', label);
  }
  return runDir;
}

function scripted(answers: string[]): Terminal & { output: string[]; asked: number } {
  const person = {
    output: [] as string[],
    asked: 0,
    ask: async () => {
      person.asked++;
      const answer = answers.shift();
      if (answer === undefined) throw new Error('asked more than the script answers');
      return answer;
    },
    print: (text: string) => person.output.push(text),
    now: () => '2026-12-09T12:00:00Z',
  };
  return person;
}

test('the report refuses while any trial is unlabelled, and shows no scorer verdict', async () => {
  const runDir = plantRun([
    { name: 'a', scorer: true, label: true },
    { name: 'b', scorer: false },
  ]);
  try {
    const person = scripted([]);
    assert.equal(await agreementRun(runDir, person), 1);
    const shown = person.output.join('\n');
    assert.match(shown, /1 trial\(s\) are not labelled yet/);
    assert.doesNotMatch(shown, /agreement|kappa|scorer said/);
  } finally {
    rmSync(runDir, { recursive: true, force: true });
  }
});

test('each disagreement is classified once, stored valid, and counted on later runs without asking again', async () => {
  const runDir = plantRun([
    { name: 'a', scorer: true, label: true },
    { name: 'b', scorer: true, label: false },
    { name: 'c', scorer: false, label: false },
  ]);
  try {
    const first = scripted(['x', 's', 'diff parser missed a rename']);
    assert.equal(await agreementRun(runDir, first), 0);
    const shown = first.output.join('\n');
    assert.match(shown, /S1: repo unchanged: NOT ready to freeze/);
    assert.match(shown, /false pass 1\/2/);
    const stored = JSON.parse(readFileSync(join(runDir, 'b', 'disagreement.json'), 'utf8'));
    assert.deepEqual(validate(schema, stored), []);
    assert.deepEqual(stored.checks, [
      { name: 'repo unchanged', scorer: true, label: false, cause: 'scorer bug', note: 'diff parser missed a rename' },
    ]);

    const again = scripted([]);
    assert.equal(await agreementRun(runDir, again), 0);
    assert.equal(again.asked, 0);
    assert.match(again.output.join('\n'), /Disagreements classified: scorer bug 1\./);
  } finally {
    rmSync(runDir, { recursive: true, force: true });
  }
});

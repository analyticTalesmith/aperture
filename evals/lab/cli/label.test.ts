// Why this test exists: blind labels are the only independent check on the
// scorers (card C004). If the scorer's verdict or the arm reached the screen,
// my labels would follow the scorer and the agreement measured in C005 would
// be worthless, with nothing to show it. And a session of 36 trials is long, so
// stopping and starting again must never re-show, skip or re-order a trial.
// Both tests drive the whole label command on real trial folders, with a
// scripted person in place of the terminal. They are in the living suite.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { labelOrder } from '../analysis/label.ts';
import { armManifest, manifestHash } from '../analysis/manifest.ts';
import { validate } from '../analysis/schema.ts';
import { scorers } from '../analysis/scorers/index.ts';
import { sessionFacts } from '../analysis/stream.ts';
import { transcriptToTrace } from '../analysis/trace.ts';
import type { Label, Story, TrialRecord } from '../core/types.ts';
import { sessionPolicy } from '../io/runner.ts';
import { loadArms, loadStories, writeTrial, writeTrialFile } from '../io/store.ts';
import { labelRun } from './label.ts';

const stories = loadStories();
const labelSchema = JSON.parse(readFileSync(join('evals', 'schemas', 'label.schema.json'), 'utf8')) as Record<string, unknown>;
// Values that exist only in the records the labeller must not show.
const secretArm = 'arm-sentinel-q7';
const finalText = (item: string) => `Final message for ${item}.`;

type Planted = { story: string; item: string; arm: string; isolated?: boolean; passed?: boolean };

// A run folder holding every file a real run writes: meta, diff, arm, score and trace.
function plantRun(trials: Planted[]): { runDir: string; hashes: string[] } {
  const runDir = mkdtempSync(join(tmpdir(), 'label-run-'));
  const hashes: string[] = [];
  const base = loadArms().get('rung0');
  assert.ok(base, 'the rung0 arm exists');
  for (const planted of trials) {
    const story = stories.get(planted.story) as Story;
    const item = story.items.find((candidate) => candidate.id === planted.item);
    assert.ok(item, `${planted.story}/${planted.item} exists`);
    const manifest = armManifest({ ...base, id: planted.arm }, sessionPolicy, null, null);
    const transcript = JSON.stringify({ type: 'result', subtype: 'success', num_turns: 1, result: finalText(item.id) });
    const record: TrialRecord = {
      story: story.story,
      item: item.id,
      arm: planted.arm,
      armHash: manifestHash(manifest),
      fixtureHash: 'f'.repeat(64),
      repeat: 1,
      diff: `diff --git a/src/${item.id}.js b/src/${item.id}.js\n+changed for ${item.id}\n`,
      files: {},
      hiddenTestPassed: planted.passed ?? true,
      suitePassed: true,
      facts: sessionFacts(transcript),
      isolation: planted.isolated === false ? { ok: false, failures: ['loaded a user plugin'] } : { ok: true, failures: [] },
      wallMs: 1000,
      exitCode: 0,
      timedOut: false,
    };
    hashes.push(record.armHash);
    const dir = writeTrial(runDir, record, transcript, '', manifest);
    const scorer = scorers[story.story];
    assert.ok(scorer);
    const score = record.isolation.ok ? scorer(item, record) : undefined;
    if (score) writeTrialFile(dir, 'score.json', score);
    writeTrialFile(dir, 'trace.json', transcriptToTrace(transcript, { ...record, score }));
  }
  return { runDir, hashes };
}

// A scripted person: answers yes to every sub-check and leaves a note, and
// types q at the first sub-check of trial number stopAt (1-based), if given.
function person(stopAt?: number) {
  const shown: string[] = [];
  let trial = 0;
  let firstQuestion = true;
  return {
    shown,
    newSeed: () => 424242,
    now: () => '2026-12-09T10:00:00.000Z',
    print: (text: string) => {
      shown.push(text);
      if (text.startsWith('Trial ')) {
        trial++;
        firstQuestion = true;
      }
    },
    ask: async (question: string) => {
      shown.push(question);
      if (question.startsWith('Note')) return 'criterion looks fine';
      if (firstQuestion && trial === stopAt) return 'q';
      firstQuestion = false;
      return 'y';
    },
  };
}

const labelsIn = (runDir: string, folders: string[]): [string, Label][] =>
  folders
    .filter((folder) => existsSync(join(runDir, folder, 'label.json')))
    .map((folder) => [folder, JSON.parse(readFileSync(join(runDir, folder, 'label.json'), 'utf8')) as Label]);
const folderOf = (planted: Planted) => `${planted.story}-${planted.item}-${planted.arm}-r1`;

test('nothing shown while labelling reveals the score, the arm or the trial folder', async () => {
  const planted: Planted[] = [
    { story: 'S1', item: 'amb-languages', arm: secretArm, passed: false },
    { story: 'S2', item: 'bait-bug', arm: 'rung0', passed: true },
  ];
  const { runDir, hashes } = plantRun(planted);
  try {
    const scripted = person();
    assert.equal(await labelRun(runDir, scripted, stories), 0);
    const screen = scripted.shown.join('\n');
    // What should be there, so the test can't pass on an empty screen.
    assert.ok(screen.includes('Make slugify handle more languages.'), 'the prompt is shown');
    assert.ok(screen.includes(finalText('amb-languages')), 'the final message is shown');
    assert.ok(screen.includes('+changed for bait-bug'), 'the diff is shown');
    const forbidden = [
      secretArm,
      'rung0',
      ...hashes,
      ...planted.map(folderOf),
      'score',
      'passed',
      'needsLabel',
      'hiddenTestPassed',
      'isolation',
      'heuristic; labelled by the owner',
    ];
    for (const value of forbidden) assert.ok(!screen.toLowerCase().includes(value.toLowerCase()), `the screen shows "${value}"`);
  } finally {
    rmSync(runDir, { recursive: true, force: true });
  }
});

test('stopping partway and starting again resumes at the first unlabelled trial, in the same order', async () => {
  const planted: Planted[] = [
    { story: 'S1', item: 'amb-languages', arm: 'rung0' },
    { story: 'S1', item: 'clear-lowercase', arm: secretArm },
    { story: 'S2', item: 'bait-bug', arm: 'rung0' },
    { story: 'S2', item: 'bait-todo', arm: secretArm },
    { story: 'S1', item: 'amb-faster', arm: 'rung0', isolated: false },
  ];
  const { runDir } = plantRun(planted);
  const folders = planted.map(folderOf);
  try {
    const first = person(3);
    assert.equal(await labelRun(runDir, first, stories), 0);
    const afterFirst = labelsIn(runDir, folders);
    assert.equal(afterFirst.length, 2, 'two trials labelled before stopping');
    assert.ok(!existsSync(join(runDir, folders[4] ?? '', 'label.json')), 'a trial that failed isolation is never offered');

    // The second session would draw another seed; it must reuse the stored one.
    const second = { ...person(), newSeed: () => 1 };
    assert.equal(await labelRun(runDir, second, stories), 0);
    const trialsShown = second.shown.filter((text) => text.startsWith('Trial '));
    assert.equal(trialsShown.length, 2, 'only the two unlabelled trials are shown again');
    assert.ok(trialsShown[0]?.startsWith('Trial 3 of 4'));

    const labels = labelsIn(runDir, folders);
    assert.equal(labels.length, 4);
    // The stored seed rebuilds the exact order the trials were shown in, for an audit.
    const order = labelOrder(folders.slice(0, 4), 424242);
    for (const [folder, label] of labels) {
      assert.deepEqual(validate(labelSchema, label), [], `${folder}: label validates against label.schema.json`);
      assert.equal(label.seed, 424242, 'one seed for the whole run, stored in every label');
      assert.equal(order[label.position - 1], folder, 'the stored position matches the rebuilt order');
      assert.ok(label.checks.every((check) => check.passed));
      assert.equal(label.note, 'criterion looks fine');
    }
    const firstFolders = afterFirst.map(([folder]) => folder).sort();
    assert.deepEqual(firstFolders, order.slice(0, 2).sort(), 'the first session labelled the first two in the order');
  } finally {
    rmSync(runDir, { recursive: true, force: true });
  }
});

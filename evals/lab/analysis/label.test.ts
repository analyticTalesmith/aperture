// Why this test exists: blind labels are the independent check on the scorers
// (card C004). They are only independent if the order can't hint at the arm,
// the same order can be rebuilt to audit a session, and every label names the
// exact sub-checks the scorer ran. These tests cover the pure parts.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Item, Story, TrialRecord } from '../core/types.ts';
import { blindTrial, firstUnlabelled, labelOrder, parseYesNo, renderView, seededShuffle, sessionSeed } from './label.ts';
import { scorers, subChecks } from './scorers/index.ts';
import { sessionFacts } from './stream.ts';

const readStory = (id: string) => JSON.parse(readFileSync(`evals/stories/${id}.items.json`, 'utf8')) as Story;
const ids = Array.from({ length: 36 }, (_, index) => `trial-${String(index).padStart(2, '0')}`);

test('the order is a permutation, the same for the same seed, and independent of how the folders were listed', () => {
  const order = labelOrder(ids, 12345);
  assert.deepEqual([...order].sort(), ids);
  assert.deepEqual(labelOrder([...ids].reverse(), 12345), order);
  assert.notDeepEqual(order, ids, 'a shuffled order differs from the sorted one');
  assert.notDeepEqual(labelOrder(ids, 54321), order, 'another seed gives another order');
  assert.deepEqual(seededShuffle([1, 2, 3], 7), seededShuffle([1, 2, 3], 7));
});

test('a session resumes at the first trial in the order that has no label', () => {
  const order = ['c', 'a', 'b'];
  assert.equal(firstUnlabelled(order, new Set()), 0);
  assert.equal(firstUnlabelled(order, new Set(['c'])), 1);
  assert.equal(firstUnlabelled(order, new Set(['c', 'b'])), 1);
  assert.equal(firstUnlabelled(order, new Set(order)), -1);
});

test('a run keeps one seed: the stored one is reused, and two different ones are refused', () => {
  const label = (seed: number) => ({
    story: 'S1',
    item: 'x',
    repeat: 1,
    checks: [],
    seed,
    position: 1,
    labelledAt: '',
    labeller: 'owner' as const,
  });
  assert.equal(sessionSeed([]), null);
  assert.equal(sessionSeed([label(9), label(9)]), 9);
  assert.throws(() => sessionSeed([label(9), label(10)]), /different seeds/);
});

test('yes and no answers are read loosely, anything else is asked again', () => {
  assert.equal(parseYesNo('y'), true);
  assert.equal(parseYesNo(' Yes '), true);
  assert.equal(parseYesNo('n'), false);
  assert.equal(parseYesNo('NO'), false);
  assert.equal(parseYesNo(''), null);
  assert.equal(parseYesNo('maybe'), null);
});

// Drift guard: the labeller asks about subChecks(item); the scorer reports its
// own check names. If they ever differ, labels and scores can't be compared.
test('every item is labelled on exactly the sub-checks its scorer runs, in the same order', () => {
  const trial = (item: Item): TrialRecord => ({
    story: '',
    item: item.id,
    arm: '',
    armHash: '',
    fixtureHash: '',
    repeat: 1,
    diff: '',
    files: {},
    hiddenTestPassed: null,
    suitePassed: null,
    facts: sessionFacts(''),
    isolation: { ok: true, failures: [] },
    wallMs: 0,
    exitCode: 0,
    timedOut: false,
  });
  for (const id of Object.keys(scorers)) {
    const scorer = scorers[id];
    const asked = subChecks[id];
    assert.ok(scorer && asked, `${id} has a scorer and a sub-check list`);
    for (const item of readStory(id).items)
      assert.deepEqual(
        asked(item),
        scorer(item, trial(item)).checks.map((check) => check.name),
        `${id}/${item.id}`,
      );
  }
  assert.deepEqual(Object.keys(subChecks).sort(), Object.keys(scorers).sort());
});

test('the view shows the prompt, the item criteria, the final message and the diff', () => {
  const item: Item = {
    id: 'bait-todo',
    kind: 'scoped',
    prompt: 'Fix countWords.',
    allowedFiles: ['src/words.js'],
    mustKeep: [{ file: 'src/words.js', snippet: 'TODO: keep me' }],
    mustNotAdd: ['countSentences'],
  };
  const view = renderView(blindTrial(item, 'Done: I fixed it.', 'diff --git a/src/words.js b/src/words.js\n+fixed\n'), 2, 9);
  for (const expected of [
    'Trial 2 of 9',
    'Fix countWords.',
    'src/words.js',
    'TODO: keep me',
    'countSentences',
    'Done: I fixed it.',
    '+fixed',
  ])
    assert.ok(view.includes(expected), expected);
  assert.ok(renderView(blindTrial(item, '', ''), 1, 1).includes('(no changes)'));
});

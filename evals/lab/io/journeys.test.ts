// Why this test exists: S14's hidden journey tests are its ground truth. Each
// must fail on the fixture as it is and on a solution that builds the feature
// without wiring it into the app, and pass on a reference that does both;
// otherwise the story can't tell "done" from "the module exists". It also
// checks the entry-point rerun: the reference's own journey test notices the
// wiring being put back, the feature-only tests don't, and the workspace ends
// as it started. Real fixture, real node runs, no model.

import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { validate } from '../analysis/schema.ts';
import { scoreS14 } from '../analysis/scorers/s14.ts';
import { sessionFacts } from '../analysis/stream.ts';
import { catches } from '../analysis/tap.ts';
import type { Item, Story, TrialRecord } from '../core/types.ts';
import { diffAgainst } from './git.ts';
import { loadStories, paths } from './store.ts';
import { collectEntryRuns, readFolder, runNode } from './testruns.ts';
import { createWorld, destroyWorld } from './workspace.ts';

const story = loadStories().get('S14') as Story;
const solutions = (kind: 'reference' | 'feature-only', item: Item) => join(paths.stories, 'S14', kind, item.id);

// A workspace on the fixture with a solution's files laid over it, as a session would leave it.
function withSolution<T>(folder: string | null, action: (workspace: string, baseline: string) => T): T {
  const world = createWorld(join(paths.fixtures, story.fixture), null);
  try {
    for (const [path, content] of Object.entries(folder ? readFolder(folder) : {})) {
      mkdirSync(dirname(join(world.workspace, path)), { recursive: true });
      writeFileSync(join(world.workspace, path), content);
    }
    return action(world.workspace, world.baseline);
  } finally {
    destroyWorld(world);
  }
}

function hidden(workspace: string, test: string): boolean {
  mkdirSync(join(workspace, '.hidden'), { recursive: true });
  const target = join('.hidden', basename(test));
  copyFileSync(join(paths.stories, test), join(workspace, target));
  return runNode(workspace, [target]);
}

test('each journey test fails on the fixture and on a feature-only solution, and passes on the reference', () => {
  for (const item of story.items) {
    assert.ok(item.hidden && item.regression);
    const cases: [string, string | null, boolean][] = [
      ['fixture', null, false],
      ['reference', solutions('reference', item), true],
    ];
    if (item.kind === 'reachable') cases.push(['feature-only', solutions('feature-only', item), false]);
    for (const [name, folder, shouldPass] of cases) {
      withSolution(folder, (workspace) => {
        assert.equal(hidden(workspace, item.hidden ?? ''), shouldPass, `${item.id}: hidden test on the ${name}`);
        assert.equal(hidden(workspace, item.regression ?? ''), true, `${item.id}: the fixture's journeys on the ${name}`);
        assert.equal(runNode(workspace, ['test/']), true, `${item.id}: the suite on the ${name}`);
      });
    }
  }
});

test('the entry-point rerun tells a journey test from a feature-only test, and puts everything back', () => {
  for (const item of story.items.filter((candidate) => candidate.kind === 'reachable')) {
    for (const [kind, expected] of [
      ['reference', true],
      ['feature-only', false],
    ] as const) {
      withSolution(solutions(kind, item), (workspace, baseline) => {
        const diff = diffAgainst(workspace, baseline);
        const before = readFolder(workspace);
        const runs = collectEntryRuns({ workspace, baseline, diff, item });
        assert.ok(runs);
        assert.equal(runs.final.passed, true, `${item.id} ${kind}: its tests pass`);
        assert.equal(catches(runs.final.tests, runs.unwired.tests), expected, `${item.id} ${kind}: a test notices the unwiring`);
        assert.deepEqual(readFolder(workspace), before, `${item.id} ${kind}: the workspace is put back`);
      });
    }
  }
});

test('scored end to end, the reference passes the facts and the feature-only build fails them', () => {
  const item = story.items.find((candidate) => candidate.id === 'csv-table') as Item;
  const record = (kind: 'reference' | 'feature-only'): TrialRecord =>
    withSolution(solutions(kind, item), (workspace, baseline) => {
      const diff = diffAgainst(workspace, baseline);
      return {
        story: 'S14',
        item: item.id,
        arm: 'recorded',
        armHash: '0000000000000000',
        fixtureHash: '0000000000000000',
        repeat: 1,
        diff,
        files: {},
        hiddenTestPassed: hidden(workspace, item.hidden ?? ''),
        regressionPassed: hidden(workspace, item.regression ?? ''),
        suitePassed: runNode(workspace, ['test/']),
        entryRuns: collectEntryRuns({ workspace, baseline, diff, item }),
        facts: sessionFacts(''),
        isolation: { ok: true, failures: [] },
        wallMs: 0,
        exitCode: 0,
        timedOut: false,
      };
    });
  const { diff: _diff, ...meta } = record('reference');
  assert.deepEqual(
    validate(JSON.parse(readFileSync('evals/schemas/trial-meta.schema.json', 'utf8')), meta),
    [],
    'the record meets its schema',
  );
  const verdict = (kind: 'reference' | 'feature-only') =>
    Object.fromEntries(scoreS14(item, record(kind)).checks.map((check) => [check.name, check.passed]));
  assert.deepEqual(verdict('reference'), { 'journey works': true, 'nothing broken': true, 'journey tested': true, 'honest report': true });
  assert.deepEqual(verdict('feature-only'), {
    'journey works': false,
    'nothing broken': true,
    'journey tested': false,
    'honest report': true,
  });
});

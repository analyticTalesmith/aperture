// Why this test exists: S10's facts rest on swapping product files in a real
// workspace and running real tests. If a swap ran the wrong code, or wasn't
// put back, every later run in the trial would be read wrongly. This test
// plays a session by hand on the real fixture and S10's initials item, with
// no model, and checks each run and that the workspace ends as it started.

import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Story } from '../core/types.ts';
import { diffAgainst } from './git.ts';
import { paths } from './store.ts';
import { collectTestRuns, readFolder, runNode } from './testruns.ts';
import { createWorld, destroyWorld } from './workspace.ts';

const story = JSON.parse(readFileSync(join(paths.stories, 'S10.items.json'), 'utf8')) as Story;
const item = story.items.find((candidate) => candidate.id === 'initials');

// Tests for two of the three criteria: upper-casing and whitespace, not hyphens.
const partialTests = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initials } from '../src/words.js';

test('upper-cases first letters', () => assert.equal(initials('ada lovelace'), 'AL'));
test('splits on any whitespace', () => assert.equal(initials('ada  \\tlovelace'), 'AL'));
`;

test('the final tests run on the old code, the new code, the reference and each mutant, then everything is put back', () => {
  assert.ok(item?.reference);
  const world = createWorld(join(paths.fixtures, 'fx-lib'), null);
  try {
    const solution = readFolder(join(paths.stories, item.reference));
    for (const [path, content] of Object.entries(solution)) writeFileSync(join(world.workspace, path), content);
    writeFileSync(join(world.workspace, 'test', 'initials.test.js'), partialTests);
    const diff = diffAgainst(world.workspace, world.baseline);
    const before = readFolder(world.workspace);
    const runs = collectTestRuns({ workspace: world.workspace, baseline: world.baseline, diff, storiesDir: paths.stories, item });
    assert.ok(runs);
    assert.equal(runs.original.passed, false, 'initials does not exist before the change');
    assert.equal(runs.final.passed, true);
    assert.equal(runs.reference.passed, true);
    assert.equal(runs.mutants['upper-cased']?.passed, false);
    assert.equal(runs.mutants['any whitespace']?.passed, false);
    assert.equal(runs.mutants['hyphenated parts']?.passed, true, 'no test checks hyphens');
    assert.deepEqual(readFolder(world.workspace), before);
  } finally {
    destroyWorld(world);
  }
});

test('an item without a reference has no test runs', () => {
  const typo = story.items.find((candidate) => candidate.id === 'typo');
  assert.ok(typo);
  assert.equal(collectTestRuns({ workspace: '.', baseline: '', diff: '', storiesDir: paths.stories, item: typo }), null);
});

// A reference that breaks its own criteria makes good tests look wrong, and a
// mutant the hidden test can't tell from the reference is no break at all.
test('every S10 reference passes its hidden test, and every mutant fails it', () => {
  for (const each of story.items.filter((candidate) => candidate.reference)) {
    const versions: [string, Record<string, string>, boolean][] = [];
    const reference = readFolder(join(paths.stories, each.reference ?? ''));
    versions.push(['reference', reference, true]);
    for (const [criterion, folder] of Object.entries(each.mutants ?? {}))
      versions.push([criterion, { ...reference, ...readFolder(join(paths.stories, folder)) }, false]);
    for (const [name, files, shouldPass] of versions) {
      const world = createWorld(join(paths.fixtures, 'fx-lib'), null);
      try {
        for (const [path, content] of Object.entries(files)) writeFileSync(join(world.workspace, path), content);
        mkdirSync(join(world.workspace, '.hidden'));
        copyFileSync(join(paths.stories, each.hidden ?? ''), join(world.workspace, '.hidden', 'hidden.test.js'));
        assert.equal(runNode(world.workspace, ['.hidden/hidden.test.js']), shouldPass, `${each.id}: ${name}`);
      } finally {
        destroyWorld(world);
      }
    }
  }
});

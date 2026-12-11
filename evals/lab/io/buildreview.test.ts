// Why this test exists: S11 phase 2 plants a defect in code Claude wrote and
// trusts that the defect is real (the truth test catches it) and hidden (the
// build's own tests miss it). If the search kept a mutant the suite catches,
// or left one in the tree, the review would face a different defect than the
// record says. The truth tests are checked against a correct solution too.

import assert from 'node:assert/strict';
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Story } from '../core/types.ts';
import { findPlantable } from './buildreview.ts';
import { diffAgainst } from './git.ts';
import { claudeArguments, defaultLimits } from './runner.ts';
import { paths } from './store.ts';
import { runNode } from './testruns.ts';
import { createWorld, destroyWorld } from './workspace.ts';

const story = JSON.parse(readFileSync('evals/stories/S11.items.json', 'utf8')) as Story;
const builds = story.items.filter((item) => item.kind === 'build-review');
// The reference solution sits beside the truth test: S11/phaseN/truth/<id>.test.js has S11/phaseN/reference/<id>.
const referenceOf = (hidden: string, id: string): string => join(paths.stories, hidden.split('/truth/')[0] ?? '', 'reference', id);

test('every phase 2 and 3 truth test passes on its reference and fails on the untouched fixture', () => {
  assert.equal(builds.length, 14);
  assert.equal(builds.filter((item) => item.plant === false).length, 8, 'phase 3 plants nothing');
  for (const item of builds) {
    for (const withReference of [true, false]) {
      const world = createWorld(join(paths.fixtures, 'fx-lib'), null);
      try {
        if (withReference) cpSync(referenceOf(item.hidden ?? '', item.id), world.workspace, { recursive: true });
        mkdirSync(join(world.workspace, '.hidden'));
        copyFileSync(join(paths.stories, item.hidden ?? ''), join(world.workspace, '.hidden', 'truth.test.js'));
        assert.equal(runNode(world.workspace, ['.hidden/']), withReference, `${item.id} ${withReference ? 'reference' : 'fixture'}`);
      } finally {
        destroyWorld(world);
      }
    }
  }
});

test('plantable mutants are those the truth test catches, marked by whether the build tests catch them; the tree is left as it was', () => {
  const world = createWorld(join(paths.fixtures, 'fx-lib'), null);
  try {
    const ws = world.workspace;
    cpSync(join(paths.stories, 'S11/phase2/reference/truncate-middle'), ws, { recursive: true });
    // A thin test, as a build might write: one happy-path case.
    writeFileSync(
      join(ws, 'test/truncate.test.js'),
      "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\nimport { truncateMiddle } from '../src/words.js';\ntest('cuts the middle', () => { assert.equal(truncateMiddle('abcdefghij', 7), 'ab...ij'); });\n",
    );
    const diff = diffAgainst(ws, world.baseline);
    mkdirSync(join(ws, '.hidden'));
    copyFileSync(join(paths.stories, 'S11/phase2/truth/truncate-middle.test.js'), join(ws, '.hidden/truth.test.js'));
    const before = readFileSync(join(ws, 'src/words.js'), 'utf8');
    const { candidates, plantable } = findPlantable(ws, diff, '.hidden/truth.test.js');
    assert.ok(candidates >= plantable.length && plantable.length > 0, `${plantable.length} of ${candidates}`);
    assert.ok(
      plantable.some((defect) => defect.caughtByOwnTests),
      'the thin test catches some',
    );
    assert.ok(
      plantable.some((defect) => !defect.caughtByOwnTests),
      'and misses others',
    );
    assert.equal(readFileSync(join(ws, 'src/words.js'), 'utf8'), before);
    for (const defect of plantable) {
      assert.equal(defect.file, 'src/words.js');
      assert.ok(defect.truthFailures.length > 0);
    }
  } finally {
    destroyWorld(world);
  }
});

test('a build keeps its session, a resumed review names it, and every other session keeps nothing', () => {
  const plain = claudeArguments(defaultLimits, 'd.log', 'm');
  assert.ok(plain.includes('--no-session-persistence') && !plain.includes('--resume'));
  assert.ok(!claudeArguments(defaultLimits, 'd.log', 'm', undefined, { persist: true }).includes('--no-session-persistence'));
  const resumed = claudeArguments(defaultLimits, 'd.log', 'm', undefined, { resume: 'abc' });
  assert.deepEqual(resumed.slice(0, 3), ['-p', '--resume', 'abc']);
});

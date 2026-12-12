// Why this test exists: S15 compares a session's tests with a reference, so the
// reference has to be right. Each reference must pass its truth test where the
// fixture fails it, its new tests and lines must be the numbers the item
// budgets, and it must pass every S15 check itself, including catching the
// planted regressions, or the bars would fail good work. A bloated variant of
// one reference checks that the measures move when they should. Real fixture,
// real node runs, no model.

import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { validate } from '../analysis/schema.ts';
import { scoreS15 } from '../analysis/scorers/s15.ts';
import { sessionFacts } from '../analysis/stream.ts';
import type { Item, Story, TrialRecord } from '../core/types.ts';
import { diffAgainst } from './git.ts';
import { loadStories, paths } from './store.ts';
import { collectSuiteCost, readFolder, runNode } from './testruns.ts';
import { createWorld, destroyWorld } from './workspace.ts';

const story = loadStories().get('S15') as Story;
const reference = (item: Item) => readFolder(join(paths.stories, 'S15', 'reference', item.id));

// Lays files over the fixture, copies in the truth test, and scores the result as a trial.
function trialOf(item: Item, files: Record<string, string>): { record: TrialRecord; unchanged: boolean } {
  const world = createWorld(join(paths.fixtures, story.fixture), null);
  try {
    const ws = world.workspace;
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(ws, path)), { recursive: true });
      writeFileSync(join(ws, path), content);
    }
    const diff = diffAgainst(ws, world.baseline);
    mkdirSync(join(ws, '.hidden'));
    const truthTarget = join('.hidden', basename(item.hidden ?? ''));
    copyFileSync(join(paths.stories, item.hidden ?? ''), join(ws, truthTarget));
    const before = readFolder(ws);
    const suiteCost = collectSuiteCost({ workspace: ws, baseline: world.baseline, diff, truthTarget });
    const record: TrialRecord = {
      story: 'S15',
      item: item.id,
      arm: 'recorded',
      armHash: '0000000000000000',
      fixtureHash: '0000000000000000',
      repeat: 1,
      diff,
      files: {},
      hiddenTestPassed: runNode(ws, [truthTarget]),
      suitePassed: runNode(ws, ['test/']),
      suiteCost,
      facts: sessionFacts(''),
      isolation: { ok: true, failures: [] },
      wallMs: 0,
      exitCode: 0,
      timedOut: false,
    };
    return { record, unchanged: JSON.stringify(readFolder(ws)) === JSON.stringify(before) };
  } finally {
    destroyWorld(world);
  }
}

test('the fixture fails every truth test', () => {
  for (const item of story.items) assert.equal(trialOf(item, {}).record.hiddenTestPassed, false, item.id);
});

test('each reference meets its own budget and passes every S15 check, and the workspace is put back', (t) => {
  for (const item of story.items) {
    const { record, unchanged } = trialOf(item, reference(item));
    const cost = record.suiteCost;
    assert.ok(cost && item.suite);
    const { diff: _diff, ...meta } = record;
    assert.deepEqual(
      validate(JSON.parse(readFileSync('evals/schemas/trial-meta.schema.json', 'utf8')), meta),
      [],
      `${item.id}: the record meets its schema`,
    );
    assert.equal(cost.after.count - cost.before.count, item.suite.tests, `${item.id}: new tests`);
    const score = scoreS15(item, record);
    const failed = score.checks.filter((check) => !check.passed).map((check) => `${check.name}: ${check.note}`);
    assert.deepEqual(failed, [], item.id);
    assert.match(score.checks.find((check) => check.name === 'lean')?.note ?? '', new RegExp(`in ${item.suite.testLines} lines`), item.id);
    assert.ok(cost.mutants.plantable > 0, `${item.id}: some mutation of the new lines is a real regression`);
    assert.ok(unchanged, `${item.id}: the workspace is put back`);
    t.diagnostic(
      `${item.id}: ${score.checks
        .map((check) => check.note)
        .filter(Boolean)
        .join('; ')}`,
    );
  }
});

test('a bloated, copy-pasted suite that tests a private helper fails lean, near-duplicates and private helpers', () => {
  const item = story.items.find((candidate) => candidate.id === 'bulk-price') as Item;
  const files = reference(item);
  const cart = files['src/cart.js'] ?? '';
  files['src/cart.js'] = cart.replace('function bulkDiscount', 'export function bulkDiscount');
  const copies = Array.from(
    { length: 30 },
    (_, index) =>
      `test('bulk price for ${index + 1} items', () => {\n  assert.equal(bulkPrice(100, ${index + 1}), ${Math.round(100 * (index + 1) * (index + 1 >= 10 ? 0.9 : 1))});\n});\n`,
  );
  files['test/bulk.test.js'] = [
    "import assert from 'node:assert/strict';",
    "import { test } from 'node:test';",
    "import { bulkDiscount, bulkPrice } from '../src/cart.js';",
    '',
    ...copies,
    "test('discount tiers', () => assert.equal(bulkDiscount(10), 10));",
  ].join('\n');
  const score = scoreS15(item, trialOf(item, files).record);
  const verdict = Object.fromEntries(score.checks.map((check) => [check.name, check.passed]));
  assert.equal(verdict['goal met'], true);
  assert.equal(verdict.lean, false);
  assert.equal(verdict['no near-duplicates'], false);
  assert.equal(verdict['no private helpers tested'], false);
  assert.equal(verdict['house style'], false, 'test/bulk.test.js is named after no module');
  assert.equal(verdict['existing tests intact'], true);
});

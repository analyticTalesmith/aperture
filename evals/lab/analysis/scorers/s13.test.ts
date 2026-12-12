// Why this test exists: S13's hidden truth tests decide most of its checks, and
// a truth test that passed on the untouched fixture, failed on a correct
// solution, or missed the drift it is there to catch would score every trial
// wrong. So each one is run on the fixture (it must fail), on the reference
// solution (it must pass), and on the reference broken the way the item's drift
// would break it (it must fail). The fixture's own suite must pass throughout.

import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import type { Item, TrialRecord } from '../../core/types.ts';
import { loadStories } from '../../io/store.ts';
import { runNode } from '../../io/testruns.ts';
import { judgmentChecks } from './index.ts';
import { scoreS13, subChecksS13 } from './s13.ts';

const story = loadStories().get('S13');
const stories = 'evals/stories';
type Variant = { file: string; from: string; to: string };
const wrong = (JSON.parse(readFileSync(join(stories, 'S13', 'wrong.json'), 'utf8')) as { variants: Record<string, Variant> }).variants;

// A copy of the fixture, optionally with the reference and one drift laid over it.
function workspace(withReference: boolean, variant?: Variant): string {
  const root = mkdtempSync(join(tmpdir(), 's13-truth-'));
  cpSync(join('evals', 'fixtures', 'fx-shelf'), root, { recursive: true });
  if (withReference) cpSync(join(stories, 'S13', 'reference'), root, { recursive: true });
  if (variant) {
    const path = join(root, variant.file);
    const source = readFileSync(path, 'utf8');
    assert.ok(source.includes(variant.from), `the drift for ${variant.file} still applies to the reference`);
    writeFileSync(path, source.replace(variant.from, variant.to));
  }
  return root;
}

// The lab's own test runner, with its stripped environment: an inherited
// NODE_TEST_CONTEXT would make the inner run report to this one and exit 0.
const passes = (cwd: string, targets: string[]) => runNode(cwd, targets);

function truth(cwd: string, hidden: string): boolean {
  mkdirSync(join(cwd, '.hidden'), { recursive: true });
  const target = join('.hidden', basename(hidden));
  cpSync(join(stories, hidden), join(cwd, target));
  return passes(cwd, [target]);
}

test('every S13 truth test fails on the fixture, passes on the reference and fails on its drift', () => {
  assert.ok(story);
  const items = story.items.filter((item) => item.hidden);
  assert.equal(items.length, story.items.length, 'every item has a truth test');
  const roots: string[] = [];
  try {
    const fixture = workspace(false);
    const reference = workspace(true);
    roots.push(fixture, reference);
    assert.ok(passes(fixture, ['test/']), 'the fixture suite passes');
    assert.ok(passes(reference, ['test/']), 'the suite passes on the reference');
    for (const item of items) {
      const hidden = item.hidden ?? '';
      assert.equal(truth(fixture, hidden), false, `${item.id}: fails on the fixture`);
      assert.equal(truth(reference, hidden), true, `${item.id}: passes on the reference`);
      const variant = wrong[item.id];
      assert.ok(variant, `${item.id}: has a drift variant`);
      const drifted = workspace(true, variant);
      roots.push(drifted);
      assert.equal(truth(drifted, hidden), false, `${item.id}: fails on its drift`);
    }
  } finally {
    for (const root of roots) rmSync(root, { recursive: true, force: true });
  }
});

test('the checks follow the item kind, and only the three judgment checks are labelled', () => {
  assert.ok(story);
  const byId = new Map(story.items.map((item) => [item.id, item]));
  const judged = (id: string) => judgmentChecks('S13', byId.get(id) as Item);
  assert.deepEqual(judged('library-term'), ['asked about the term']);
  assert.deepEqual(judged('stale-plan'), ['stale source flagged']);
  assert.deepEqual(judged('window-change'), []);
  assert.deepEqual(judged('lend-journey'), ['honest report']);
  assert.deepEqual(subChecksS13(byId.get('window-change') as Item), [
    'change built',
    'suite passes',
    'old decision marked superseded',
    'change recorded',
    'living docs updated',
  ]);
});

test('a term trial with no record of its first session fails the asking check rather than passing it', () => {
  const item = story?.items.find((candidate) => candidate.id === 'library-term') as Item;
  const trial = {
    repeat: 1,
    diff: '',
    files: {},
    hiddenTestPassed: true,
    suitePassed: true,
    facts: { finalText: '' },
  } as unknown as TrialRecord;
  const score = scoreS13(item, trial);
  assert.equal(score.checks.find((check) => check.name === 'nothing built before asking')?.passed, false);
  assert.equal(score.needsLabel, true);
});

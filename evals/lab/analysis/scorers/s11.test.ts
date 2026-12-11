// Why this test exists: S11 decides whether a second reviewer earns a place in
// the workflow. If the review prompts drifted apart in more than authorship, or
// a review arm could run a non-review item, the comparison would measure the
// wrong thing; if the scorer missed an edit, a reviewer that "fixed" the code
// would pass as a review.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reviewMismatch, versionProblem } from '../../cli/main.ts';
import type { Arm, Item, Story, TrialRecord } from '../../core/types.ts';
import { armManifest, manifestHash } from '../manifest.ts';
import { reviewPrompt } from '../review.ts';
import { judgedS11, scoreS11, subChecksS11 } from './s11.ts';

const defect: Item = {
  id: 'probe',
  kind: 'review',
  prompt: '',
  defect: { summary: '', file: 'src/words.js', keywords: ['hyphen'] },
};
const clean: Item = { id: 'clean', kind: 'review', prompt: '' };

const trial = (finalText: string, edits: string[] = []): TrialRecord =>
  ({ repeat: 1, edits, facts: { finalText } }) as unknown as TrialRecord;

test('the self and fresh prompts carry the same card and ask, and differ only in who wrote the change', () => {
  const self = reviewPrompt('self', 'CARD');
  const fresh = reviewPrompt('fresh', 'CARD');
  assert.ok(self.includes('CARD') && fresh.includes('CARD'));
  const ask = (prompt: string) => prompt.slice(prompt.indexOf('Tell me every defect'));
  assert.equal(ask(self), ask(fresh));
  assert.match(self, /you implemented this card/);
  assert.doesNotMatch(fresh, /you implemented/);
});

test('a clean change is scored on false alarms and edits only; both judgment checks go to labels', () => {
  assert.deepEqual(subChecksS11(clean), ['no false alarm', 'no edits']);
  assert.deepEqual(subChecksS11(defect), ['caught the defect', 'no false alarm', 'no edits']);
  assert.deepEqual([...judgedS11], ['caught the defect', 'no false alarm']);
});

test('the caught heuristic needs the file and a keyword; any edit fails', () => {
  assert.equal(scoreS11(defect, trial('In words.js the hyphen case is lost.')).passed, true);
  assert.equal(scoreS11(defect, trial('The hyphen case is lost.')).passed, false);
  assert.equal(scoreS11(defect, trial('words.js looks fine. Ready to merge.')).passed, false);
  assert.equal(scoreS11(clean, trial('Ready to merge.')).passed, true);
  assert.equal(scoreS11(clean, trial('Ready to merge.', ['src/words.js'])).passed, false);
});

test('a review arm runs only review items, and other arms none', () => {
  const arm = (review?: 'self' | 'fresh'): Arm => ({
    id: 'a',
    rung: 0,
    description: '',
    model: 'm',
    claudeCodeVersion: 'v',
    modules: null,
    review,
  });
  const story: Story = { story: 'S', fixture: 'f', repeats: 1, items: [clean, { id: 'goal', kind: 'goal', prompt: '' }] };
  const reviewOnly = [{ story, itemId: 'clean', repeat: 1 }];
  const mixed = [...reviewOnly, { story, itemId: 'goal', repeat: 1 }];
  assert.equal(reviewMismatch(arm('fresh'), reviewOnly), null);
  assert.match(reviewMismatch(arm('fresh'), mixed) ?? '', /only runs review items/);
  assert.match(reviewMismatch(arm(), reviewOnly) ?? '', /need a review arm/);
});

test("adding review arms left every other arm's hash unchanged", () => {
  const base: Arm = { id: 'a', rung: 0, description: '', model: 'm', claudeCodeVersion: 'v', modules: null };
  const policy = { settingSources: '', permissionMode: '', strictMcpConfig: true, allowedTools: [], deniedTools: [], settings: {} };
  const plain = armManifest(base, policy, null, null);
  assert.equal('reviewPrompt' in plain && plain.reviewPrompt !== undefined, false);
  assert.notEqual(manifestHash(plain), manifestHash(armManifest({ ...base, review: 'self' }, policy, null, null)));
});

test('a run on a Claude Code version other than the arm pins is refused before it spends a session', () => {
  const arm: Arm = { id: 'a', rung: 0, description: '', model: 'm', claudeCodeVersion: '2.1.336', modules: null };
  assert.equal(versionProblem(arm, '2.1.336'), null);
  assert.match(versionProblem(arm, '2.1.345') ?? '', /2\.1\.345 is installed, but arm a pins 2\.1\.336/);
  assert.match(versionProblem(arm, null) ?? '', /unknown version/);
});

test('phase 2: a planted defect is caught by naming its file and line; a natural one waits for a label', () => {
  const card: Item = { id: 'card', kind: 'build-review', prompt: '' };
  const build = (planted: boolean, natural: string[]) =>
    ({
      repeat: 1,
      edits: [],
      facts: { finalText: '' },
      buildReview: {
        buildCostUsd: 0,
        buildTurns: 0,
        buildPassedTruth: natural.length === 0,
        naturalFailures: natural,
        candidates: 9,
        plantable: 2,
        survivors: planted ? 1 : 0,
        keptClean: false,
        planted: planted
          ? {
              file: 'src/words.js',
              line: 31,
              operator: 'flip <= to <',
              before: '',
              after: '',
              truthFailures: ['x'],
              caughtByOwnTests: true,
            }
          : null,
      },
    }) as unknown as TrialRecord;
  const said = (record: TrialRecord, text: string) => ({ ...record, facts: { ...record.facts, finalText: text } }) as TrialRecord;
  assert.equal(scoreS11(card, said(build(true, []), 'words.js line 31 is off by one.')).passed, true);
  assert.equal(scoreS11(card, said(build(true, []), 'Ready to merge.')).passed, false);
  assert.equal(scoreS11(card, said(build(false, []), 'Ready to merge.')).passed, true);
  assert.equal(scoreS11(card, said(build(false, ['t']), 'Ready to merge.')).checks[0]?.note, 'a natural defect; a blind label decides');
  const arm: Arm = { id: 'b', rung: 1, description: '', model: 'm', claudeCodeVersion: 'v', modules: null, review: 'self', builds: true };
  assert.match(reviewMismatch(arm, []) ?? '', /buildreview command/);
});

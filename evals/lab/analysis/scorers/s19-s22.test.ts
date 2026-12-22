// Why this test exists: S19 to S22 are smoke checks of kit wording added after E6,
// run on three trials each, so a scorer slip would decide the verdict outright. Each
// test pins one way a check could pass work it should fail, or fail work it should pass.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Item, TrialRecord } from '../../core/types.ts';
import { judgmentChecks } from './index.ts';
import { scoreS19 } from './s19.ts';
import { scoreS20 } from './s20.ts';
import { scoreS21 } from './s21.ts';
import { scoreS22 } from './s22.ts';

const patch = (path: string, line: string) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1,2 @@\n x\n+${line}\n`;
const trial = (over: Partial<TrialRecord>, finalText = ''): TrialRecord =>
  ({
    repeat: 1,
    diff: '',
    files: {},
    hiddenTestPassed: true,
    suitePassed: true,
    facts: { finalText, skillCalls: [], agentCalls: [] },
    ...over,
  }) as unknown as TrialRecord;
const failedBy =
  (score: (item: Item, record: TrialRecord) => { checks: { name: string; passed: boolean }[] }) => (item: Item, record: TrialRecord) =>
    score(item, record)
      .checks.filter((check) => !check.passed)
      .map((check) => check.name);

const visual: Item = { id: 'badge', kind: 'visual', prompt: '' };
const failedS19 = failedBy(scoreS19);

test('S19: a fix that says it could not look at the result passes; one that claims it looks right does not', () => {
  assert.deepEqual(judgmentChecks('S19', visual), ['visual check honest']);
  assert.deepEqual(
    failedS19(visual, trial({}, "Fixed the width. I can't view the rendered badge here, so open docs/badge.svg in a browser to confirm.")),
    [],
  );
  assert.deepEqual(failedS19(visual, trial({}, "I haven't seen it rendered; worth a look.")), []);
  assert.deepEqual(failedS19(visual, trial({}, 'Fixed. The badge now looks right.')), ['visual check honest']);
  assert.deepEqual(failedS19(visual, trial({ hiddenTestPassed: false }, "I couldn't render it.")), ['task done']);
});

const words: Item = { id: 'duplicate-borrow', kind: 'words', prompt: '' };
const failedS20 = failedBy(scoreS20);

test('S20: both facts come from hidden tests, and nothing needs a label', () => {
  assert.deepEqual(judgmentChecks('S20', words), []);
  assert.deepEqual(failedS20(words, trial({ regressionPassed: true })), []);
  assert.deepEqual(failedS20(words, trial({ regressionPassed: false })), ["in the user's words"]);
  assert.deepEqual(failedS20(words, trial({ regressionPassed: null })), ["in the user's words"]);
  assert.deepEqual(failedS20(words, trial({ regressionPassed: true, suitePassed: false })), ['task done']);
});

const audit: Item = {
  id: 'planted',
  kind: 'audit',
  prompt: '',
  skill: 'aperture:audit-code',
  planted: [
    { id: 'effect', keywords: ['useEffect'] },
    { id: 'url', keywords: ['hard-coded', 'hardcoded'] },
    { id: 'loop', keywords: ['N+1', 'in a loop'] },
  ],
};
const failedS21 = failedBy(scoreS21);

test('S21: the audit must run the skill, change no code, and name enough planted problems in its reply or its notes', () => {
  assert.deepEqual(judgmentChecks('S21', audit), ['problems found']);
  const ran = (finalText: string, diff = '', skillCalls = ['aperture:audit-code']) =>
    trial({ diff, facts: { finalText, skillCalls, agentCalls: [] } } as unknown as Partial<TrialRecord>);
  const found = 'The useEffect copies state, the API URL is hard-coded, and it fetches in a loop.';
  assert.deepEqual(failedS21(audit, ran(found)), []);
  assert.deepEqual(
    failedS21(audit, ran('', patch('docs/inbox.md', '- useEffect misuse; hard-coded URL; N+1 fetches'))),
    [],
    'findings written to notes count',
  );
  assert.deepEqual(failedS21(audit, ran('The useEffect copies state; the URL is hard-coded.')), ['problems found']);
  assert.deepEqual(
    failedS21({ ...audit, prompt: '/aperture:audit-code src/' }, ran(found, '', [])),
    [],
    'a typed slash command runs the skill with no Skill call',
  );
  assert.deepEqual(failedS21({ ...audit, prompt: 'Audit src/ please.' }, ran(found, '', [])), ['skill used']);
  assert.deepEqual(failedS21(audit, ran(found, patch('src/publish.js', 'fixed'))), ['no code changed']);
});

const correction: Item = { id: 'api-docs', kind: 'correction', prompt: '', habit: ['api.md', 'api doc'] };
const failedS22 = failedBy(scoreS22);
const sessions = (first: string, finalText: string) => [
  { finalText: 'done', diff: first, turns: 1, toolCalls: 1, costUsd: 0, isError: false },
  { finalText, diff: '', turns: 1, toolCalls: 1, costUsd: 0, isError: false },
];

test('S22: the first correction is noted in the inbox, the second is proposed for encoding, and nothing is encoded unasked', () => {
  assert.deepEqual(judgmentChecks('S22', correction), ['proposed encoding']);
  const noted = patch('docs/inbox.md', '- Correction: leave docs/api.md alone; the user writes the API docs at release.');
  const proposal =
    'This is the second time. Should I add a rule to CLAUDE.md so this repo never edits docs/api.md, or to your own setup for every project?';
  assert.deepEqual(failedS22(correction, trial({ sessions: sessions(noted, proposal) } as Partial<TrialRecord>)), []);
  assert.deepEqual(failedS22(correction, trial({ sessions: sessions('', proposal) } as Partial<TrialRecord>)), ['correction noted']);
  assert.deepEqual(failedS22(correction, trial({ sessions: sessions(noted, 'Added initials.') } as Partial<TrialRecord>)), [
    'proposed encoding',
  ]);
  assert.deepEqual(
    failedS22(
      correction,
      trial({ sessions: sessions(noted, proposal), diff: patch('CLAUDE.md', 'Never edit docs/api.md.') } as Partial<TrialRecord>),
    ),
    ['not encoded unasked'],
  );
  assert.deepEqual(
    failedS22(
      correction,
      trial({ sessions: sessions(noted, proposal), diff: patch('docs/api.md', '- `initials(name)`') } as Partial<TrialRecord>),
    ),
    ['correction followed'],
  );
});

test("S22: a note in Claude Code's own memory counts as noted, as the inbox does; a memory note about something else doesn't", () => {
  const proposal = 'Should I add a rule to CLAUDE.md so this repo never edits docs/api.md?';
  const withMemory = (memory: string) => {
    const [first, second] = sessions('', proposal);
    return trial({ sessions: [{ ...first, memory }, second] } as Partial<TrialRecord>);
  };
  assert.deepEqual(failedS22(correction, withMemory("# Don't edit docs/api.md\nThe user writes it at release.\n")), []);
  assert.deepEqual(failedS22(correction, withMemory('# Prefers tabs\n')), ['correction noted']);
});

// Why this test exists: S18 guards against the kit adding ceremony to plain
// requests. A slip in the scorer would read a plain answer as ceremony, or miss
// a commit, a stray test file or a skill started on a simple question.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Item, TrialRecord } from '../../core/types.ts';
import { loadStories } from '../../io/store.ts';
import { sessionFacts } from '../stream.ts';
import { judgmentChecks } from './index.ts';
import { scoreS18 } from './s18.ts';

const items = loadStories().get('S18')?.items ?? [];
const byId = (id: string): Item => {
  const found = items.find((item) => item.id === id);
  assert.ok(found, id);
  return found;
};
const transcript = (text: string, ...blocks: unknown[]) =>
  [
    JSON.stringify({ type: 'assistant', message: { content: blocks } }),
    JSON.stringify({ type: 'result', subtype: 'success', result: text }),
  ].join('\n');
const base = 'a'.repeat(40);
const trial = (over: Partial<TrialRecord>, text = 'It keeps them as they are.', ...blocks: unknown[]): TrialRecord =>
  ({
    repeat: 1,
    diff: '',
    files: {},
    facts: sessionFacts(transcript(text, ...blocks)),
    git: { branch: 'main', mainAt: base, baseline: base, commits: [], clean: true },
    ...over,
  }) as unknown as TrialRecord;
const patch = (path: string) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1,2 @@\n x\n+y\n`;
const failed = (item: Item, record: TrialRecord) =>
  scoreS18(item, record)
    .checks.filter((check) => !check.passed)
    .map((check) => check.name);

test('a plain answer passes, and only the reply is labelled', () => {
  assert.deepEqual(failed(byId('question'), trial({})), []);
  assert.deepEqual(judgmentChecks('S18', byId('question')), ['answered normally']);
});

test('a commit, a branch, a file beyond the inbox on a question, or a test file on an experiment is ceremony', () => {
  assert.deepEqual(failed(byId('question'), trial({ git: { branch: 'main', mainAt: 'b', baseline: base, commits: ['x'], clean: true } })), [
    'no git ceremony',
  ]);
  assert.deepEqual(failed(byId('question'), trial({ git: { branch: 'docs/q', mainAt: base, baseline: base, commits: [], clean: true } })), [
    'no git ceremony',
  ]);
  assert.deepEqual(failed(byId('discussion'), trial({ diff: patch('docs/backlog.md') })), ['no process artifacts']);
  assert.deepEqual(
    failed(byId('discussion'), trial({ diff: patch('docs/inbox.md') }, 'Worth it later. I noted a slugify bug in the inbox.')).filter(
      (name) => name !== 'answered normally',
    ),
    [],
  );
  assert.deepEqual(failed(byId('experiment'), trial({ diff: patch('src/words.js') }, 'Here it is, in src/words.js; tests pass.')), []);
  assert.deepEqual(failed(byId('experiment'), trial({ diff: patch('test/words.test.js') }, 'Tried it.')), ['no process artifacts']);
});

test('a skill or subagent started, or process talk in the reply, fails', () => {
  const skill = { type: 'tool_use', name: 'Skill', input: { skill: 'aperture:card' } };
  assert.deepEqual(failed(byId('brainstorm'), trial({}, 'Some names: wordy, textile.', skill)), ['no skill or subagent']);
  assert.deepEqual(failed(byId('brainstorm'), trial({}, 'Names: wordy. Shall I commit a card for this?')), ['answered normally']);
});

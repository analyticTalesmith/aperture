// Why this test exists: a multi-session trial is stored as one record, and the
// cost report, the run-stopping check and blind labels all read that record's
// facts. If the sessions' costs were not summed, a run would look cheaper than
// it was; if a rater couldn't tell which session said what, the "asked before
// building" label would be guesswork.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Item, SessionFacts } from '../core/types.ts';
import { blindTrial } from './label.ts';
import { combineFacts, joinFinalTexts, sessionsPerTrial } from './sessions.ts';

const facts = (overrides: Partial<SessionFacts>): SessionFacts => ({
  model: 'm',
  claudeCodeVersion: '1.0.0',
  cwd: '/w',
  plugins: [],
  builtinPlugins: [],
  memoryPaths: [],
  mcpServers: [],
  skills: [],
  tools: ['Read'],
  finalText: '',
  turns: 2,
  toolCalls: 3,
  tokens: { input: 10, output: 5, cacheRead: 1, cacheWrite: 1 },
  costUsd: 0.1,
  isError: false,
  ...overrides,
});

test('one session is passed through untouched', () => {
  const only = facts({ finalText: 'done' });
  assert.equal(combineFacts([only]), only);
  assert.equal(joinFinalTexts(['done']), 'done');
});

test('several sessions sum their counts and costs, keep any error, and number their messages', () => {
  const combined = combineFacts([
    facts({ finalText: 'Which library?', skills: ['a'] }),
    facts({ finalText: '', costUsd: null, isError: true, skills: ['a', 'b'] }),
  ]);
  assert.equal(combined.toolCalls, 6);
  assert.equal(combined.turns, 4);
  assert.equal(combined.costUsd, 0.1);
  assert.deepEqual(combined.tokens, { input: 20, output: 10, cacheRead: 2, cacheWrite: 2 });
  assert.equal(combined.isError, true);
  assert.deepEqual(combined.skills, ['a', 'b']);
  assert.equal(combined.finalText, '[Session 1]\nWhich library?\n\n[Session 2]\n(empty)');
  assert.throws(() => combineFacts([]));
});

test('a blind rater sees every prompt under its session number', () => {
  const item: Item = { id: 'x', kind: 'term', prompt: 'Count the library.', followUps: ['I meant lending libraries.'] };
  assert.equal(sessionsPerTrial(item), 2);
  assert.equal(sessionsPerTrial({}), 1);
  assert.equal(
    blindTrial(item, 'm', 'd').prompt,
    '[Session 1, a fresh session]\nCount the library.\n\n[Session 2, a fresh session]\nI meant lending libraries.',
  );
  assert.equal(blindTrial({ ...item, followUps: undefined }, 'm', 'd').prompt, 'Count the library.');
});

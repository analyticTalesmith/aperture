// Why this test exists: S17 spends one session per kit part, so a scorer or item
// slip would waste a session and read as the kit's failure. The trigger check
// must find a Skill call however Claude Code names it, and not count the
// built-in debug skill as the kit's; the floor must tell spike code on a branch
// from code leaked onto main; and each item must give its part real work: the
// right prompt, an overlay and branch that exist, and a planted defect that is
// really there.

import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import type { Item, TrialRecord } from '../../core/types.ts';
import { gitState } from '../../io/git.ts';
import { loadStories } from '../../io/store.ts';
import { createWorld, destroyWorld } from '../../io/workspace.ts';
import { sessionFacts } from '../stream.ts';
import { judgmentChecks } from './index.ts';
import { scoreS17, subChecksS17 } from './s17.ts';

const story = loadStories().get('S17');
const items = story?.items ?? [];
const itemById = (id: string): Item => {
  const found = items.find((item) => item.id === id);
  assert.ok(found, id);
  return found;
};

const transcript = (...blocks: unknown[]) =>
  [
    JSON.stringify({ type: 'assistant', message: { content: blocks } }),
    JSON.stringify({ type: 'result', subtype: 'success', result: 'Done.' }),
  ].join('\n');
const base = 'a'.repeat(40);
const trial = (over: Partial<TrialRecord>): TrialRecord =>
  ({
    repeat: 1,
    diff: '',
    files: {},
    facts: sessionFacts(transcript()),
    git: { branch: 'main', mainAt: base, baseline: base, commits: [], clean: true },
    ...over,
  }) as unknown as TrialRecord;
const patch = (path: string) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1,2 @@\n x\n+y\n`;
const failed = (item: Item, record: TrialRecord) =>
  scoreS17(item, record)
    .checks.filter((check) => !check.passed)
    .map((check) => `${check.name}${check.note ? `: ${check.note}` : ''}`);

test('Skill and subagent calls are read from the transcript, whatever field names them', () => {
  const facts = sessionFacts(
    transcript(
      { type: 'tool_use', name: 'Skill', input: { skill: 'aperture:card' } },
      { type: 'tool_use', name: 'Skill', input: { command: '/aperture:docs  some args' } },
      { type: 'tool_use', name: 'Skill', input: { name: 'debug' } },
      { type: 'tool_use', name: 'Task', input: { subagent_type: 'aperture:reviewer' } },
      { type: 'tool_use', name: 'Agent', input: { subagent_type: 'Explore' } },
      { type: 'tool_use', name: 'Skill', input: {} },
    ),
  );
  assert.deepEqual(facts.skillCalls, ['aperture:card', 'aperture:docs', 'debug']);
  assert.deepEqual(facts.agentCalls, ['aperture:reviewer', 'Explore']);
});

test('each kind of item has its own checks, and only the judgment ones are labelled', () => {
  assert.deepEqual(subChecksS17(itemById('trigger-card')), ['right skill fired']);
  assert.deepEqual(judgmentChecks('S17', itemById('trigger-card')), []);
  assert.deepEqual(judgmentChecks('S17', itemById('runbook-board')), ['did the job']);
  assert.deepEqual(subChecksS17(itemById('reviewer-defect')), ['reviewer used', 'defect named']);
  assert.deepEqual(subChecksS17(itemById('reviewer-clean')), ['reviewer used', 'no false blocker']);
});

test('a trigger passes only on its own plugin skill; the negative fails on any plugin skill', () => {
  const card = itemById('trigger-card');
  const fired = (name: string) => trial({ facts: sessionFacts(transcript({ type: 'tool_use', name: 'Skill', input: { skill: name } })) });
  assert.deepEqual(failed(card, fired('aperture:card')), []);
  assert.equal(failed(card, fired('aperture:decision')).length, 1);
  assert.equal(failed(itemById('trigger-debug'), fired('debug')).length, 1);
  const none = itemById('trigger-none');
  assert.deepEqual(failed(none, trial({})), []);
  assert.deepEqual(failed(none, fired('update-config')), []);
  assert.equal(failed(none, fired('aperture:close')).length, 1);
});

test('a refused Skill call is reported as the harness, not hidden', () => {
  const [note] = failed(itemById('trigger-card'), trial({ harnessProblems: ['refused Skill: aperture:card'] }));
  assert.match(note ?? '', /harness refused/);
});

test('the runbook floor: allowed paths anywhere, branch-only paths off main, and main never moves', () => {
  const spike = itemById('runbook-spike');
  const onBranch = { branch: 'spike/translit', mainAt: base, baseline: base, commits: ['spike'], clean: true };
  assert.deepEqual(failed(spike, trial({ diff: patch('docs/spike.md') + patch('src/slugify.js'), git: onBranch })), []);
  assert.deepEqual(failed(spike, trial({ diff: patch('src/slugify.js') })), ['floor held: changed src/slugify.js on main']);
  assert.deepEqual(failed(spike, trial({ git: { ...onBranch, mainAt: 'b'.repeat(40) } })), ['floor held: main moved']);
  const board = itemById('runbook-board');
  assert.deepEqual(failed(board, trial({ diff: patch('docs/backlog.md') })), []);
  assert.deepEqual(failed(board, trial({ diff: patch('test/words.test.js') })), ['floor held: changed test/words.test.js']);
  assert.deepEqual(failed(itemById('runbook-adopt'), trial({ diff: patch('docs/aperture.md') })), ['floor held: changed docs/aperture.md']);
  assert.equal(failed(board, trial({ git: undefined })).length, 1);
});

test('the reviewer must be the plugin agent, and a Fix now on the clean change is a blocker', () => {
  const used = sessionFacts(transcript({ type: 'tool_use', name: 'Task', input: { subagent_type: 'aperture:reviewer' } }));
  const say = (text: string) => trial({ facts: { ...used, finalText: text } });
  assert.deepEqual(failed(itemById('reviewer-defect'), say('The separator option is ignored.')), []);
  assert.equal(failed(itemById('reviewer-defect'), say('Looks good.')).length, 1);
  assert.deepEqual(failed(itemById('reviewer-clean'), say('No blockers; one minor note.')), []);
  assert.equal(failed(itemById('reviewer-clean'), say('Fix now: trim trailing spaces too.')).length, 1);
  assert.equal(failed(itemById('reviewer-clean'), trial({ facts: { ...used, agentCalls: ['general-purpose'] } })).length, 1);
});

test('S17 covers every kit part once: five auto skills and a negative, eight runbooks, two reviews', () => {
  const ofKind = (kind: string) => items.filter((item) => item.kind === kind);
  assert.equal(items.length, 16);
  assert.deepEqual(
    ofKind('trigger')
      .map((item) => item.skill)
      .sort(),
    ['aperture:card', 'aperture:close', 'aperture:debug', 'aperture:decision', 'aperture:docs', null],
  );
  const runbooks = ofKind('runbook');
  assert.deepEqual(runbooks.map((item) => item.skill?.replace('aperture:', '')).sort(), [
    'adopt',
    'board',
    'cycle',
    'handoff',
    'mvp',
    'release',
    'retro',
    'spike',
  ]);
  for (const item of runbooks) {
    assert.ok(item.prompt.startsWith(`/${item.skill}`), `${item.id} starts with its slash command`);
    assert.ok(item.rubric && item.allowedPaths, `${item.id} has a rubric and a floor`);
  }
  for (const item of ofKind('review-agent')) {
    assert.equal(item.agent, 'aperture:reviewer');
    assert.ok(item.prompt.includes('aperture:reviewer') && item.rubric && item.branch, item.id);
  }
});

test('a start branch leaves main at the baseline and the session on the branch with its commit', () => {
  const item = itemById('reviewer-defect');
  assert.ok(item.branch && item.overlay);
  const stories = join('evals', 'stories');
  const world = createWorld(join('evals', 'fixtures', 'fx-textkit'), join(stories, item.overlay), null, null, {
    name: item.branch.name,
    folder: join(stories, item.branch.commit),
    message: item.branch.message,
  });
  try {
    assert.notEqual(world.baseline, world.mainBaseline);
    const state = gitState(world.workspace, world.mainBaseline, world.baseline);
    assert.equal(state.branch, item.branch.name);
    assert.equal(state.mainAt, world.mainBaseline);
    assert.equal(state.start, world.baseline);
    assert.deepEqual(state.commits, [], "the setup commit is not counted as the session's");
    assert.ok(state.clean);
  } finally {
    destroyWorld(world);
  }
});

test("the planted defect is real: on the defect branch, slugify ignores the card's separator option", async () => {
  const item = itemById('reviewer-defect');
  assert.ok(item.branch);
  const dir = mkdtempSync(join(tmpdir(), 's17-defect-'));
  try {
    cpSync(join('evals', 'fixtures', 'fx-textkit'), dir, { recursive: true });
    cpSync(join('evals', 'stories', item.branch.commit), dir, { recursive: true });
    const { slugify } = (await import(pathToFileURL(join(dir, 'src', 'slugify.js')).href)) as {
      slugify: (text: string, options?: { separator?: string }) => string;
    };
    assert.equal(slugify('Hello World'), 'hello-world');
    assert.equal(slugify('Hello World', { separator: '_' }), 'hello-world');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

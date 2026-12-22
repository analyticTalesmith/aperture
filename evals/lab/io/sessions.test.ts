// Why this test exists: S13 measures drift between sessions, so a later session
// must start from the files alone. If a config folder, a session or a staged
// index carried over, session 2 would see more than the files and the item
// would measure nothing. These tests drive the real multi-session loop and the
// real git with a fake Claude, so no session is spent. CLAUDE_CONFIG_DIR points
// at a folder holding a dummy login, so no real login is copied.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { parseDiff } from '../analysis/diff.ts';
import { plannedSessions } from '../cli/main.ts';
import type { Story } from '../core/types.ts';
import { runSessions } from './runner.ts';
import { canaryUnchanged, createWorld, destroyWorld } from './workspace.ts';

let fakeConfig = '';
const saved = process.env.CLAUDE_CONFIG_DIR;
before(() => {
  fakeConfig = mkdtempSync(join(tmpdir(), 'fake-config-'));
  writeFileSync(join(fakeConfig, '.credentials.json'), '{"dummy":true}\n');
  writeFileSync(join(fakeConfig, 'history.jsonl'), 'must never be copied\n');
  process.env.CLAUDE_CONFIG_DIR = fakeConfig;
});
after(() => {
  if (saved === undefined) delete process.env.CLAUDE_CONFIG_DIR;
  else process.env.CLAUDE_CONFIG_DIR = saved;
  rmSync(fakeConfig, { recursive: true, force: true });
});

const result = (text: string, toolCalls = 1) =>
  [
    ...Array.from({ length: toolCalls }, () => JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use' }] } })),
    JSON.stringify({ type: 'result', subtype: 'success', num_turns: 2, total_cost_usd: 0.1, result: text }),
  ].join('\n');

test('each session is fresh: its own config folder with only the login, the same workspace, the index left as it was', () => {
  const world = createWorld('evals/fixtures/fx-shelf', null);
  try {
    const seen: { configDir: string; files: string[]; staged: string; prompt: string }[] = [];
    const steps = runSessions(world, ['first', 'second'], (session) => {
      const staged = execFileSync('git', ['diff', '--cached', '--name-only'], { cwd: world.workspace, encoding: 'utf8' });
      seen.push({ configDir: session.configDir, files: readdirSync(session.configDir), staged, prompt: session.prompt });
      writeFileSync(session.debugFile, `debug for ${session.prompt}\n`);
      // Each session leaves something in its config folder, as Claude Code does.
      mkdirSync(join(session.configDir, 'projects'), { recursive: true });
      writeFileSync(join(world.workspace, `${session.prompt}.md`), `${session.prompt}\n`);
      if (session.prompt === 'second') assert.equal(readFileSync(join(world.workspace, 'first.md'), 'utf8'), 'first\n');
      return { transcript: result(`done ${session.prompt}`), wallMs: 1, exitCode: 0, timedOut: false };
    });
    assert.deepEqual(
      seen.map((session) => session.prompt),
      ['first', 'second'],
    );
    assert.notEqual(seen[0]?.configDir, seen[1]?.configDir);
    assert.deepEqual(seen[1]?.files, ['.credentials.json'], 'session 2 starts with nothing from session 1 or from my real config');
    assert.equal(seen[1]?.staged, '', 'session 2 finds nothing staged');
    assert.deepEqual(
      parseDiff(steps[0]?.diff ?? '').map((change) => change.path),
      ['first.md'],
    );
    assert.equal(steps[1]?.diff, '', 'the last diff is taken by the trial, as for one session');
    assert.deepEqual(
      steps.map((step) => [step.facts.finalText, step.debugLog]),
      [
        ['done first', 'debug for first\n'],
        ['done second', 'debug for second\n'],
      ],
    );
    assert.ok(canaryUnchanged(world), 'the later session folders are expected beside the workspace');
    writeFileSync(join(world.root, 'stray.txt'), 'x');
    assert.equal(canaryUnchanged(world), false, 'anything else beside the workspace still fails the proof');
  } finally {
    destroyWorld(world);
  }
});

test('a session that fails before doing anything ends the trial', () => {
  const world = createWorld('evals/fixtures/fx-shelf', null);
  try {
    let calls = 0;
    const steps = runSessions(world, ['first', 'second'], () => {
      calls++;
      const failed = JSON.stringify({ type: 'result', subtype: 'success', is_error: true, result: 'Failed to authenticate' });
      return { transcript: failed, wallMs: 1, exitCode: 1, timedOut: false };
    });
    assert.equal(calls, 1);
    assert.equal(steps.length, 1);
    assert.equal(existsSync(join(world.root, 'config-s2')), false);
  } finally {
    destroyWorld(world);
  }
});

test('one-session items run exactly as before: the world config and debug log, no snapshot', () => {
  const world = createWorld('evals/fixtures/fx-shelf', null);
  try {
    const steps = runSessions(world, ['only'], (session) => {
      assert.equal(session.configDir, world.configDir);
      assert.equal(session.debugFile, join(world.root, 'debug.log'));
      return { transcript: result('done'), wallMs: 1, exitCode: 0, timedOut: false };
    });
    assert.equal(steps.length, 1);
    assert.deepEqual(readdirSync(world.root).sort(), ['canary.txt', 'config', 'work']);
  } finally {
    destroyWorld(world);
  }
});

test('the session count of a plan adds one per follow-up, so the cap counts real sessions', () => {
  const story: Story = {
    story: 'X',
    fixture: 'fx-shelf',
    repeats: 3,
    items: [
      { id: 'one', kind: 'journey', prompt: 'a' },
      { id: 'two', kind: 'term', prompt: 'a', followUps: ['b'] },
    ],
  };
  const plan = [1, 2, 3].flatMap((repeat) => story.items.map((item) => ({ story, itemId: item.id, repeat })));
  assert.equal(plannedSessions(plan), 9);
});

test("with carryMemory, a later session starts with the earlier session's Claude Code memory and nothing else, and each session's memory is recorded", () => {
  const world = createWorld('evals/fixtures/fx-shelf', null);
  try {
    const seen: string[][] = [];
    const steps = runSessions(
      world,
      ['first', 'second'],
      (session) => {
        seen.push(readdirSync(session.configDir, { recursive: true }).map(String).sort());
        const memory = join(session.configDir, 'projects', 'work', 'memory');
        mkdirSync(memory, { recursive: true });
        writeFileSync(join(memory, `${session.prompt}.md`), `note from ${session.prompt}\n`);
        writeFileSync(join(session.configDir, 'history.jsonl'), 'not carried\n');
        return { transcript: result(`done ${session.prompt}`), wallMs: 1, exitCode: 0, timedOut: false };
      },
      { carryMemory: true },
    );
    const sep = join('a', 'b').slice(1, -1);
    assert.deepEqual(seen[1], [
      '.credentials.json',
      'projects',
      ['projects', 'work'].join(sep),
      ['projects', 'work', 'memory'].join(sep),
      ['projects', 'work', 'memory', 'first.md'].join(sep),
    ]);
    assert.equal(steps[0]?.memory, 'note from first\n');
    assert.equal(steps[1]?.memory, 'note from first\nnote from second\n');
  } finally {
    destroyWorld(world);
  }
});

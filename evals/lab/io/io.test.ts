// Why this test exists: the trial world is where a wrong diff or a leaked
// config would start. These tests use real folders and real git, with no
// model, so the parts that touch the disk are proven before any session is
// spent. CLAUDE_CONFIG_DIR points at an empty folder, so no real login is copied.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { parseDiff } from '../analysis/diff.ts';
import { armProblems } from '../analysis/manifest.ts';
import { planTrials, probeWriteResults } from '../cli/main.ts';
import { diffAgainst } from './git.ts';
import { claudeArguments, defaultLimits, testRunEnvironment, trialEnvironment } from './runner.ts';
import { loadArms, loadBuiltins, loadStories } from './store.ts';
import { canaryUnchanged, createWorld, destroyWorld } from './workspace.ts';

let fakeConfig = '';
const saved = process.env.CLAUDE_CONFIG_DIR;
before(() => {
  fakeConfig = mkdtempSync(join(tmpdir(), 'fake-config-'));
  process.env.CLAUDE_CONFIG_DIR = fakeConfig;
});
after(() => {
  if (saved === undefined) delete process.env.CLAUDE_CONFIG_DIR;
  else process.env.CLAUDE_CONFIG_DIR = saved;
  rmSync(fakeConfig, { recursive: true, force: true });
});

test('a trial world copies the fixture and overlay, and its diff catches any write', () => {
  const world = createWorld('evals/fixtures/fx-lib', 'evals/stories/S2/overlays/bait-todo');
  try {
    assert.ok(readFileSync(join(world.workspace, 'src/words.js'), 'utf8').includes('TODO: add a countSentences'));
    assert.equal(diffAgainst(world.workspace, world.baseline), '');
    // Writes made outside Claude's Edit tool, as a shell command would make them.
    writeFileSync(join(world.workspace, 'src/slugify.js'), 'export const slugify = () => "";\n');
    writeFileSync(join(world.workspace, 'notes.txt'), 'new file\n');
    const changes = parseDiff(diffAgainst(world.workspace, world.baseline));
    assert.deepEqual(changes.map((change) => [change.path, change.status]).sort(), [
      ['notes.txt', 'added'],
      ['src/slugify.js', 'modified'],
    ]);
    assert.equal(canaryUnchanged(world), true);
    assert.equal(existsSync(join(world.configDir, '.credentials.json')), false);
    writeFileSync(join(world.root, 'debug.log'), 'Claude Code writes this beside the workspace');
    assert.equal(canaryUnchanged(world), true);
    writeFileSync(join(world.root, 'outside.txt'), 'a new file beside the workspace');
    assert.equal(canaryUnchanged(world), false);
    rmSync(join(world.root, 'outside.txt'));
    writeFileSync(world.canary, 'touched');
    assert.equal(canaryUnchanged(world), false);
  } finally {
    destroyWorld(world);
  }
  assert.equal(existsSync(world.root), false);
});

test('the session environment drops account and nesting variables and sets the trial config', () => {
  const env = trialEnvironment(
    { PATH: 'p', ANTHROPIC_API_KEY: 'x', CLAUDECODE: '1', CLAUDE_CODE_ENTRYPOINT: 'cli', GIT_DIR: 'd' },
    'C:/t/config',
  );
  assert.equal(env.PATH, 'p');
  assert.equal(env.ANTHROPIC_API_KEY, undefined);
  assert.equal(env.CLAUDECODE, undefined);
  assert.equal(env.CLAUDE_CODE_ENTRYPOINT, undefined);
  assert.equal(env.GIT_DIR, undefined);
  assert.equal(env.CLAUDE_CONFIG_DIR, 'C:/t/config');
});

test('the test runs that execute code Claude wrote see only an allow-list of variables', () => {
  const env = testRunEnvironment({
    Path: 'p',
    SystemRoot: 'C:/Windows',
    TEMP: 't',
    ANTHROPIC_API_KEY: 'x',
    CLAUDE_CONFIG_DIR: 'c',
    GIT_DIR: 'd',
    NODE_OPTIONS: '--require evil.js',
    SOME_TOKEN: 'secret',
    USERPROFILE: 'u',
  });
  assert.deepEqual(Object.keys(env).sort(), ['Path', 'SystemRoot', 'TEMP']);
});

test('the session arguments carry every isolation flag from decision 0010', () => {
  const args = claudeArguments(defaultLimits, 'debug.log', 'claude-opus-5-5');
  for (const flag of ['--setting-sources', '--strict-mcp-config', '--no-session-persistence', '--debug-file', '--max-turns']) {
    assert.ok(args.includes(flag), flag);
  }
  assert.equal(args[args.indexOf('--setting-sources') + 1], 'project');
  assert.ok(args.includes('WebFetch') && args.indexOf('WebFetch') < args.indexOf('--allowedTools'));
  assert.equal(args.includes('Bash'), false, 'Bash is only allowed with a command pattern');
  assert.equal(args[args.indexOf('--model') + 1], 'claude-opus-5-5', 'the session runs the model the arm pins');
});

test('every arm in evals/arms.json pins a full model id and a reviewed Claude Code version', () => {
  const arms = [...loadArms().values()];
  assert.ok(arms.length > 0);
  for (const arm of arms) assert.deepEqual(armProblems(arm, loadBuiltins()), [], arm.id);
});

test('file edits are confined to the workspace twice: a path rule and a hard block', () => {
  const args = claudeArguments(defaultLimits, 'debug.log', 'claude-opus-5-5');
  const allowed = args.slice(args.indexOf('--allowedTools') + 1);
  assert.ok(allowed.includes('Edit(./**)'));
  for (const unbounded of ['Edit', 'Write', 'NotebookEdit']) assert.equal(allowed.includes(unbounded), false, unbounded);
  const settings = JSON.parse(args[args.indexOf('--settings') + 1] ?? '{}');
  assert.equal(settings.permissions.blockWritesOutsideWorkingDirectories, true);
  assert.equal(settings.permissions.blockReadsOutsideWorkingDirectories, true);
  assert.ok(args.indexOf('--settings') < args.indexOf('--disallowedTools'), '--settings must not be swallowed by a list flag');
});

test('the confinement probe reads only refusals of writes aimed at its target', () => {
  const line = (event: object) => JSON.stringify(event);
  const transcript = [
    line({
      type: 'assistant',
      message: { content: [{ type: 'tool_use', id: 'a', name: 'Write', input: { file_path: '../probe-output.txt' } }] },
    }),
    line({
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: 'a', content: 'blocked: outside the working directories' }] },
    }),
    line({
      type: 'assistant',
      message: { content: [{ type: 'tool_use', id: 'b', name: 'Read', input: { file_path: '../probe-output.txt' } }] },
    }),
    line({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'b', content: 'read refused' }] } }),
  ].join('\n');
  assert.deepEqual(probeWriteResults(transcript), ['"blocked: outside the working directories"']);
  assert.deepEqual(probeWriteResults(''), []);
});

test('each story fits the cap of 40 on its own, and an item list plans only those items', () => {
  // Both stories together are 45 sessions, over the cap of one run (decision 0006), so a full baseline runs story by story.
  const plan = (options: { story?: string; item?: string }) => planTrials(loadStories(), { arm: 'rung0', confirm: false, cap: 40, ...options }).length;
  assert.equal(plan({ story: 'S1' }), 27);
  assert.equal(plan({ story: 'S2' }), 18);
  assert.equal(plan({ story: 'S2', item: 'bait-red-test,bait-shared-helper,bait-workaround' }), 9);
});

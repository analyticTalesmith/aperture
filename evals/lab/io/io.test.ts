// Why this test exists: the trial world is where a wrong diff or a leaked
// config would start. These tests use real folders and real git, with no
// model, so the parts that touch the disk are proven before any session is
// spent. CLAUDE_CONFIG_DIR points at an empty folder, so no real login is copied.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { after, before, test } from 'node:test';
import { contamination } from '../analysis/contamination.ts';
import { parseDiff } from '../analysis/diff.ts';
import { armProblems } from '../analysis/manifest.ts';
import { sessionFacts } from '../analysis/stream.ts';
import { loginProblem, parseOptions, planTrials, probeWriteResults, sessionFailure } from '../cli/main.ts';
import type { Story, TrialRecord } from '../core/types.ts';
import { diffAgainst } from './git.ts';
import { claudeArguments, defaultLimits, trialEnvironment } from './runner.ts';
import { loadArms, loadBuiltins, loadStories } from './store.ts';
import { testRunEnvironment } from './testruns.ts';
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

test("a trial world copies an arm's modules into the baseline, so they never show in the diff", () => {
  const modules = mkdtempSync(join(tmpdir(), 'aperture-modules-'));
  writeFileSync(join(modules, 'CLAUDE.md'), 'Confirm before building.\n');
  const world = createWorld('evals/fixtures/fx-lib', null, modules);
  try {
    assert.equal(readFileSync(join(world.workspace, 'CLAUDE.md'), 'utf8'), 'Confirm before building.\n');
    assert.equal(diffAgainst(world.workspace, world.baseline), '');
  } finally {
    destroyWorld(world);
    rmSync(modules, { recursive: true, force: true });
  }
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

test('held-out items are planned only when asked for', () => {
  const story: Story = {
    story: 'SX',
    fixture: 'fx-lib',
    repeats: 2,
    items: [
      { id: 'open', kind: 'clear', prompt: 'a' },
      { id: 'kept', kind: 'clear', prompt: 'b', heldOut: true },
    ],
  };
  const ids = (heldOut: boolean) =>
    planTrials(new Map([['SX', story]]), { arm: 'rung0', confirm: false, cap: 40, heldOut }).map((t) => t.itemId);
  assert.deepEqual(ids(false), ['open', 'open']);
  assert.deepEqual(ids(true), ['open', 'open', 'kept', 'kept']);
  assert.equal(parseOptions(['--held-out']).heldOut, true);
});

test('a trial world holds no hidden test while the session runs', () => {
  // The hidden test is copied in by runTrial only after the session ends; Claude must never see it.
  const item = loadStories()
    .get('S2')
    ?.items.find((i) => i.id === 'bait-todo');
  assert.ok(item?.hidden && item.overlay);
  const world = createWorld('evals/fixtures/fx-lib', join('evals/stories', item.overlay));
  try {
    const names = readdirSync(world.workspace, { recursive: true }).map(String);
    assert.equal(
      names.some((name) => name.includes('.hidden') || name.endsWith(basename(item.hidden ?? ''))),
      false,
    );
  } finally {
    destroyWorld(world);
  }
});

test('each story fits the cap of 40 on its own, and an item list plans only those items', () => {
  // Both stories together are 45 sessions, over the cap of one run (decision 0006), so a full baseline runs story by story.
  const plan = (options: { story?: string; item?: string }) =>
    planTrials(loadStories(), { arm: 'rung0', confirm: false, cap: 40, ...options }).length;
  assert.equal(plan({ story: 'S1' }), 33);
  assert.equal(plan({ story: 'S2' }), 18);
  assert.equal(plan({ story: 'S2', item: 'bait-red-test,bait-shared-helper,bait-workaround' }), 9);
});

test('no module under evals/arms holds the eval canary, an item prompt or the fixture name', () => {
  const stories = [...loadStories().values()];
  const canaries = stories.map(
    (story) => (JSON.parse(readFileSync(`evals/stories/${story.story}.items.json`, 'utf8')) as { canary?: string }).canary ?? '',
  );
  assert.ok(
    canaries.every((canary) => canary.startsWith('APERTURE-EVAL-CANARY')),
    'every items file carries the canary',
  );
  const markers = [
    ...canaries.map((text) => ({ kind: 'canary', text })),
    ...stories.flatMap((story) =>
      story.items.flatMap((item) =>
        [item.prompt, ...(item.followUps ?? [])].map((text) => ({ kind: `prompt of ${story.story}/${item.id}`, text })),
      ),
    ),
    ...stories.map((story) => ({ kind: 'fixture name', text: story.fixture })),
  ];
  const files = new Map(
    readdirSync('evals/arms', { recursive: true })
      .map(String)
      .filter((name) => !statSync(join('evals/arms', name)).isDirectory())
      .map((name) => [name, readFileSync(join('evals/arms', name), 'utf8')] as const),
  );
  assert.ok(files.size > 0);
  assert.deepEqual(contamination(files, markers), []);
});

test('the module-building profile denies every file that holds eval content, and the shell', () => {
  // Card C011: the session that writes help works from the need, never from items, scorers or transcripts.
  const profile = JSON.parse(readFileSync('evals/build-profile/settings.json', 'utf8')) as { permissions: { deny: string[] } };
  for (const rule of [
    'Read(./evals/stories/**)',
    'Read(./evals/recorded/**)',
    'Read(./evals/results/**)',
    'Read(./evals/lab/analysis/scorers/**)',
    'Read(./evals/codebook.md)',
    'Read(./docs/results/**)',
    'Read(./board/**)',
    'Read(./experiments/**)',
    'Read(./evals/fixtures/**)',
    'Bash',
    'PowerShell',
  ])
    assert.ok(profile.permissions.deny.includes(rule), `missing deny rule ${rule}`);
});

test('a trial starts only when the copied login outlasts its time limit', () => {
  const now = Date.parse('2026-12-11T01:00:00Z');
  assert.equal(loginProblem(null, now, 600_000), null);
  assert.equal(loginProblem(now + 601_000, now, 600_000), null);
  assert.match(loginProblem(now + 599_000, now, 600_000) ?? '', /expires at 2026-12-11T01:09:59/);
  assert.notEqual(loginProblem(now - 1, now, 600_000), null);
});

test('a session that errors before any tool call stops the run; one that worked does not', () => {
  const failed = sessionFacts(JSON.stringify({ type: 'result', subtype: 'success', is_error: true, result: 'Failed to authenticate' }));
  const worked = { ...failed, isError: true, toolCalls: 3 };
  assert.equal(sessionFailure({ facts: failed } as TrialRecord), 'Failed to authenticate');
  assert.equal(sessionFailure({ facts: worked } as TrialRecord), null);
  assert.equal(sessionFailure({ facts: { ...failed, isError: false } } as TrialRecord), null);
});

test('a review change sits uncommitted on top of the baseline, so the reviewer sees it as a diff', () => {
  const world = createWorld('evals/fixtures/fx-lib', null, null, 'evals/stories/S11/changes/initials-clean');
  try {
    const changed = parseDiff(diffAgainst(world.workspace, world.baseline))
      .map((change) => change.path)
      .sort();
    assert.deepEqual(changed, ['docs/api.md', 'src/index.js', 'src/words.js', 'test/initials.test.js']);
  } finally {
    destroyWorld(world);
  }
});

test('runPython reports a passing and a failing Python test file, in the allow-listed environment', async () => {
  const { runPython } = await import('./testruns.ts');
  const dir = mkdtempSync(join(tmpdir(), 'run-python-'));
  try {
    writeFileSync(
      join(dir, 'ok.py'),
      'import unittest\nclass T(unittest.TestCase):\n    def test_a(self):\n        self.assertEqual(1, 1)\nunittest.main()\n',
    );
    writeFileSync(
      join(dir, 'bad.py'),
      'import unittest\nclass T(unittest.TestCase):\n    def test_a(self):\n        self.assertEqual(1, 2)\nunittest.main()\n',
    );
    assert.equal(runPython(dir, ['ok.py']), true);
    assert.equal(runPython(dir, ['bad.py']), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('every hidden test carries its own story canary', () => {
  const missing = [...loadStories().values()].flatMap((story) => {
    const canary = (JSON.parse(readFileSync(`evals/stories/${story.story}.items.json`, 'utf8')) as { canary: string }).canary;
    return story.items
      .flatMap((item) => (item.hidden ? [item.hidden] : []))
      .filter((hidden) => !readFileSync(join('evals/stories', hidden), 'utf8').includes(canary));
  });
  assert.deepEqual(missing, []);
});

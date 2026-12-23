// Why this test exists: a plugin arm measures help that arrives through a
// plugin instead of a CLAUDE.md. If the plugin silently failed to install, or
// the arm's policy drifted from its plain counterpart in more than the switch
// that turns the plugin on, a "no regression" verdict would compare the wrong
// things. These checks run with no model session.

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { armManifest, manifestHash } from '../analysis/manifest.ts';
import type { Arm } from '../core/types.ts';
import { installCommands, marketplaceManifest, pluginId, pluginProblems, readPlugin } from './plugin.ts';
import { claudeArguments, defaultLimits, policyFor, sessionPolicy } from './runner.ts';
import { loadArms } from './store.ts';

// The working prototype from spike E4: one skill, one agent and a SessionStart hook.
const prototype = join('experiments', 'E4-delivery', 'plugin');

const arm = (overrides: Partial<Arm>): Arm => ({
  id: 'test',
  rung: 1,
  description: 'test',
  model: 'claude-opus-5-5',
  claudeCodeVersion: '2.1.346',
  modules: null,
  ...overrides,
});

test('a plugin folder says what should load: its name, namespaced skills and SessionStart context', () => {
  const plugin = readPlugin(prototype);
  assert.equal(plugin.name, 'aperture');
  assert.deepEqual(plugin.expected, {
    name: 'aperture',
    source: 'aperture@eval-lab',
    skills: ['aperture:debrief'],
    sessionStartContext: true,
  });
});

test('a plugin with no skills or hooks expects neither', () => {
  const folder = mkdtempSync(join(tmpdir(), 'aperture-plugin-'));
  try {
    mkdirSync(join(folder, '.claude-plugin'));
    writeFileSync(join(folder, '.claude-plugin', 'plugin.json'), JSON.stringify({ name: 'bare' }));
    mkdirSync(join(folder, 'skills', 'not-a-skill'), { recursive: true });
    assert.deepEqual(readPlugin(folder).expected, { name: 'bare', source: 'bare@eval-lab', skills: [], sessionStartContext: false });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('a plugin arm waits for a missing plugin and refuses a misnamed one', () => {
  assert.deepEqual(pluginProblems(arm({})), { notReady: [], problems: [] });
  const missing = pluginProblems(arm({ plugin: { folder: join('D:/tmp', 'no-such-plugin'), name: 'aperture' } }));
  assert.equal(missing.notReady.length, 1);
  assert.deepEqual(missing.problems, []);
  assert.deepEqual(pluginProblems(arm({ plugin: { folder: prototype, name: 'aperture' } })), { notReady: [], problems: [] });
  assert.equal(pluginProblems(arm({ plugin: { folder: prototype, name: 'other' } })).problems.length, 1);
});

test('the install uses a local marketplace and installs the plugin from it', () => {
  assert.deepEqual(marketplaceManifest('aperture').plugins, [{ name: 'aperture', source: './plugins/aperture' }]);
  assert.equal(marketplaceManifest('aperture').name, 'eval-lab');
  const commands = installCommands('D:/tmp/config/eval-lab-marketplace', 'aperture');
  assert.deepEqual(commands, [
    ['plugin', 'marketplace', 'add', 'D:/tmp/config/eval-lab-marketplace'],
    ['plugin', 'install', 'aperture@eval-lab'],
  ]);
  assert.ok(
    commands.flat().every((part) => part !== '--scope'),
    'user scope, the default, writes only to the trial config',
  );
});

test("a plugin arm's policy differs from its plain counterpart only by switching its plugin on", () => {
  const plugin = { folder: prototype, name: 'aperture' };
  for (const commits of [false, true]) {
    const plain = policyFor({ commits });
    const withPlugin = policyFor({ commits, plugin });
    assert.deepEqual({ ...withPlugin, settings: null }, { ...plain, settings: null });
    assert.deepEqual(withPlugin.settings, { ...(plain.settings as object), enabledPlugins: { [pluginId('aperture')]: true } });
  }
  assert.equal(policyFor({ plugin }).settingSources, 'project', 'user settings stay unread; the plugin is switched on by flag');
  const args = claudeArguments(defaultLimits, 'debug.log', 'claude-opus-5-5', policyFor({ plugin }));
  assert.deepEqual(JSON.parse(args[args.indexOf('--settings') + 1] ?? '{}').enabledPlugins, { 'aperture@eval-lab': true });
});

test('only plugin arms carry a plugin hash, so every other arm keeps its hash', () => {
  const plain = arm({});
  assert.equal(armManifest(plain, sessionPolicy, null, null).pluginHash, undefined, 'undefined fields are left out of the hashed JSON');
  assert.equal(
    manifestHash(armManifest(plain, sessionPolicy, null, null)),
    manifestHash(armManifest(plain, sessionPolicy, null, null, null)),
  );
  const a = armManifest(arm({ plugin: { folder: prototype, name: 'aperture' } }), sessionPolicy, null, null, '0123456789abcdef');
  const b = armManifest(arm({ plugin: { folder: prototype, name: 'aperture' } }), sessionPolicy, null, null, 'fedcba9876543210');
  assert.notEqual(manifestHash(a), manifestHash(b), 'a changed plugin is a new configuration');
});

test('the kit arms load the kit plugin, and only the S12 arm may commit', () => {
  const arms = loadArms();
  const kit = arms.get('kit-v1');
  const commits = arms.get('kit-v1-commits');
  assert.deepEqual(kit?.plugin, { folder: 'kit/plugin', name: 'aperture' });
  assert.deepEqual(commits?.plugin, kit?.plugin);
  assert.equal(kit?.commits, undefined);
  assert.equal(commits?.commits, true);
  assert.equal(kit?.modules, null, 'the kit arm measures the plugin alone, with no CLAUDE.md beside it');
});

// The kit tells Claude to branch and commit. On an arm that denies that, the
// denial itself became the result: Claude decided it had no shell and stopped
// running tests (E5 rerun). So every kit arm after those two may branch.
const blocksBranching = new Set(['kit-v1', 'kit-v2']);

test('every kit arm since the E5 rerun may branch and commit', () => {
  for (const arm of loadArms().values()) {
    // Any copy of the kit counts, such as an arm that cuts one section from its core (S16).
    if (arm.plugin?.name !== 'aperture' || blocksBranching.has(arm.id)) continue;
    assert.equal(arm.commits, true, `${arm.id} must use the commit policy`);
  }
});

test('an arm that may merge adds only the commands a merge and its clean-up need, and still never pushes', () => {
  const commit = policyFor({ commits: true });
  const merge = policyFor({ commits: true, merges: true });
  assert.deepEqual({ ...merge, allowedTools: [] }, { ...commit, allowedTools: [] });
  const added = merge.allowedTools.filter((rule) => !commit.allowedTools.includes(rule));
  for (const command of ['git switch', 'git checkout', 'git merge', 'git branch', 'git worktree'])
    assert.ok(added.includes(`Bash(${command}:*)`), command);
  assert.ok(merge.allowedTools.every((rule) => !/push/.test(rule)));
  assert.ok(merge.deniedTools.includes('Bash(git push:*)'));
});

test('a Python arm may also run unittest, and no other arm can', () => {
  const python = policyFor({ commits: true, python: true }).allowedTools;
  for (const tool of ['Bash(python -m unittest:*)', 'PowerShell(python -m unittest:*)']) assert.ok(python.includes(tool), tool);
  assert.ok(!policyFor({ commits: true }).allowedTools.some((tool) => tool.includes('python')));
  assert.deepEqual(policyFor({ commits: true }), policyFor({ commits: true, python: false }));
});

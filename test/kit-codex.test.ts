// Why this test exists: the Codex build is a translation of the Claude Code
// plugin, made at install time, and nothing in Codex fails loudly when it is
// wrong. A skill left with Claude's names points the agent at commands that
// don't exist; a user-invoked skill without its Codex policy starts on its own;
// a link rewritten wrongly sends the agent to nothing; and an install that
// rewrote AGENTS.md whole would delete the user's own instructions.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { beginMarker, codexFiles, endMarker, mergeAgentsMd } from '../kit/codex/adapter.ts';

const plugin = fileURLToPath(new URL('../kit/plugin', import.meta.url));
const files = codexFiles(plugin);
const skills = [...files.agentsFolder].filter(([path]) => path.endsWith('/SKILL.md'));

test('every skill becomes an aperture- skill, and exactly the user-invoked ones get the explicit-only policy', () => {
  assert.equal(skills.length, 15);
  for (const [path, text] of skills) {
    const name = path.split('/')[1] ?? '';
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: \\S`));
    assert.doesNotMatch(text.split('---')[1] ?? '', /disable-model-invocation|argument-hint/);
  }
  const explicit = [...files.agentsFolder.keys()].filter((path) => path.endsWith('agents/openai.yaml'));
  assert.deepEqual(explicit.map((path) => path.split('/')[1]).sort(), [...files.userInvoked].sort());
  assert.equal(files.userInvoked.length, 13);
});

test('no Claude-only name is left where the agent reads it as an instruction', () => {
  const core = files.core('/ref');
  for (const [path, text] of [...skills, ['core', core], ...files.codexFolder] as [string, string][]) {
    assert.doesNotMatch(text, /CLAUDE_PLUGIN_ROOT|\/aperture:|aperture:[a-z]/, path);
    if (path !== 'core') assert.doesNotMatch(text, /\bClaude\b/, path);
  }
  assert.ok(core.includes('/ref/standards.md') && core.includes('$aperture-decision'));
  assert.ok(core.includes('smallest model and reasoning effort') && !/Haiku|Sonnet|Opus/.test(core), 'model tiers in Codex terms');
});

test('every relative link in a skill resolves inside the installed layout', () => {
  for (const [path, text] of skills) {
    for (const [, link] of text.matchAll(/\]\((\.[^)#]+)/g)) {
      const target = resolve('/agents', dirname(path), link ?? '')
        .replaceAll('\\', '/')
        .replace(/^[A-Z]:/, '');
      assert.ok(files.agentsFolder.has(target.replace(/^\/agents\//, '')), `${path} -> ${link}`);
    }
  }
});

test('the core fits well inside AGENTS.md and the reviewer and rules are well formed', () => {
  assert.ok(files.core('/ref').length < 12_000);
  const toml = files.codexFolder.get('agents/aperture-reviewer.toml') ?? '';
  assert.match(toml, /^name = "aperture-reviewer"\ndescription = ".+"\ndeveloper_instructions = '''\n/);
  assert.ok(toml.trimEnd().endsWith("'''") && toml.includes('never edit'));
  assert.match(files.codexFolder.get('rules/aperture.rules') ?? '', /pattern = \["git","push","--force"\],\n {4}decision = "forbidden"/);
});

test("merging into AGENTS.md keeps the user's text, replaces an old block and removes cleanly", () => {
  const block = `${beginMarker}\nnew\n${endMarker}\n`;
  assert.equal(mergeAgentsMd('', block), block);
  const mine = '# My rules\n\nBe brief.\n';
  const merged = mergeAgentsMd(mine, block);
  assert.ok(merged.startsWith(`# My rules\n\nBe brief.\n\n${beginMarker}`));
  const replaced = mergeAgentsMd(merged.replace('new', 'old'), block);
  assert.equal(replaced, merged);
  assert.equal(mergeAgentsMd(merged, ''), mine);
});

test('install writes only into the repository it is given, and uninstall removes only what it wrote', () => {
  const repo = mkdtempSync(join(tmpdir(), 'aperture-codex-'));
  try {
    mkdirSync(join(repo, '.git'));
    mkdirSync(join(repo, '.agents', 'skills', 'mine'), { recursive: true });
    writeFileSync(join(repo, '.agents', 'skills', 'mine', 'SKILL.md'), 'kept');
    writeFileSync(join(repo, 'AGENTS.md'), '# Project\n');
    const run = (...args: string[]) =>
      spawnSync(process.execPath, [fileURLToPath(new URL('../kit/codex/install.ts', import.meta.url)), repo, ...args], {
        encoding: 'utf8',
      });
    assert.equal(run().status, 0);
    assert.ok(!existsSync(join(repo, '.agents', 'skills', 'aperture-card')), 'a dry run writes nothing');
    assert.equal(run('--apply').status, 0);
    assert.ok(existsSync(join(repo, '.agents', 'skills', 'aperture-card', 'agents', 'openai.yaml')));
    assert.ok(readFileSync(join(repo, 'AGENTS.md'), 'utf8').includes('.agents/aperture/reference/standards.md'));
    assert.equal(run('--uninstall', '--apply').status, 0);
    assert.ok(!existsSync(join(repo, '.agents', 'skills', 'aperture-card')) && !existsSync(join(repo, '.agents', 'aperture')));
    assert.equal(readFileSync(join(repo, '.agents', 'skills', 'mine', 'SKILL.md'), 'utf8'), 'kept');
    assert.equal(readFileSync(join(repo, 'AGENTS.md'), 'utf8'), '# Project\n');
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

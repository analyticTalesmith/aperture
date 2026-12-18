// Why this test exists: the kit's always-on core reaches a session only through
// the SessionStart hook's JSON. If the JSON is malformed, the placeholder is left
// unfilled, the core outgrows the 10,000-character hook limit, or the measured
// instructions drift from their measured wording, every session silently loses
// them. Nothing else would notice. The core is two parts, one hook each,
// because the cap is per hook: each part must fit, and together they must hold
// every measured section.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../kit/plugin/hooks/session-start.mjs', import.meta.url));
const pluginRoot = fileURLToPath(new URL('../kit/plugin', import.meta.url)).replaceAll('\\', '/');

const parts = ['context.md', 'context-code.md'];

function runHook(part = 'context.md'): { hookSpecificOutput: { hookEventName: string; additionalContext: string } } {
  const result = spawnSync(process.execPath, [hook, part], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('the hook prints SessionStart additionalContext as valid JSON', () => {
  const output = runHook();
  assert.equal(output.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.ok(output.hookSpecificOutput.additionalContext.length > 0);
});

test('each part of the core fits under the per-hook limit of 10,000 characters, and hooks.json runs every part', () => {
  for (const part of parts) assert.ok(runHook(part).hookSpecificOutput.additionalContext.length < 10_000, part);
  const config = readFileSync(new URL('../kit/plugin/hooks/hooks.json', import.meta.url), 'utf8');
  for (const part of parts) assert.ok(config.includes(`"${part}"`), part);
});

test('the reference path points into the installed plugin', () => {
  const context = runHook().hookSpecificOutput.additionalContext;
  assert.ok(!context.includes('${CLAUDE_PLUGIN_ROOT}'));
  assert.ok(context.includes(`${pluginRoot}/reference/standards.md`));
});

test('the measured sections are carried over verbatim', () => {
  const context = parts.map((part) => runHook(part).hookSpecificOutput.additionalContext).join('\n');
  const measured = readFileSync(new URL('../kit/source/measured-sections.md', import.meta.url), 'utf8');
  for (const section of measured.split(/^(?=# )/m)) {
    const body = section.replace(/^# .*\n/, '').trim();
    assert.ok(context.includes(body), `missing or changed: ${section.split('\n')[0]}`);
  }
});

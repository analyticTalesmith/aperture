// Why this test exists: the kit's always-on core reaches a session only through
// the SessionStart hook's JSON. If the JSON is malformed, the placeholder is left
// unfilled, the core outgrows the 10,000-character hook limit, or the measured
// instructions drift from their measured wording, every session silently loses
// them. Nothing else would notice.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../kit/plugin/hooks/session-start.mjs', import.meta.url));
const pluginRoot = fileURLToPath(new URL('../kit/plugin', import.meta.url)).replaceAll('\\', '/');

function runHook(): { hookSpecificOutput: { hookEventName: string; additionalContext: string } } {
  const result = spawnSync(process.execPath, [hook], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('the hook prints SessionStart additionalContext as valid JSON', () => {
  const output = runHook();
  assert.equal(output.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.ok(output.hookSpecificOutput.additionalContext.length > 0);
});

test('the core fits under the hook limit of 10,000 characters', () => {
  assert.ok(runHook().hookSpecificOutput.additionalContext.length < 10_000);
});

test('the reference path points into the installed plugin', () => {
  const context = runHook().hookSpecificOutput.additionalContext;
  assert.ok(!context.includes('${CLAUDE_PLUGIN_ROOT}'));
  assert.ok(context.includes(`${pluginRoot}/reference/standards.md`));
});

test('the measured sections are carried over verbatim', () => {
  const context = runHook().hookSpecificOutput.additionalContext;
  const measured = readFileSync(new URL('../kit/source/measured-sections.md', import.meta.url), 'utf8');
  for (const section of measured.split(/^(?=# )/m)) {
    const body = section.replace(/^# .*\n/, '').trim();
    assert.ok(context.includes(body), `missing or changed: ${section.split('\n')[0]}`);
  }
});

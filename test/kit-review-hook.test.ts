// Why this test exists: the kit's capture rule only works if Claude looks at the
// code next to its edit, and E6 and E7 showed that a core line alone doesn't make
// it look (S16 neighbour-function, 0 of 3 twice). The review-after-edit hook
// delivers the reminder at the moment it matters, once per file per session. If
// it fires on every edit, it floods the context; if it never fires, or fires on
// the inbox note it asks for, the reminder is lost or loops. Nothing else would
// notice either.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../kit/plugin/hooks/review-after-edit.mjs', import.meta.url));
const markers = mkdtempSync(join(tmpdir(), 'review-hook-test-'));
after(() => rmSync(markers, { recursive: true, force: true }));

function runHook(input: object): string {
  const env = { ...process.env, TMPDIR: markers, TEMP: markers, TMP: markers };
  const result = spawnSync(process.execPath, [hook], { input: JSON.stringify(input), encoding: 'utf8', env });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

function edit(session: string, file: string, tool = 'Edit'): object {
  return { session_id: session, cwd: '/work', hook_event_name: 'PostToolUse', tool_name: tool, tool_input: { file_path: `/work/${file}` } };
}

test('the first edit of a code file asks for a review of the code around it, naming the file and the inbox', () => {
  const output = JSON.parse(runHook(edit('s1', 'src/words.js')));
  assert.equal(output.hookSpecificOutput.hookEventName, 'PostToolUse');
  const text: string = output.hookSpecificOutput.additionalContext;
  assert.ok(text.includes('src/words.js'), text);
  assert.ok(text.includes('inbox'), text);
});

test('a second edit of the same file in the same session stays silent', () => {
  runHook(edit('s2', 'src/words.js'));
  assert.equal(runHook(edit('s2', 'src/words.js', 'Write')), '');
});

test('the same file in another session is reminded again', () => {
  runHook(edit('s3', 'src/words.js'));
  assert.notEqual(runHook(edit('s4', 'src/words.js')), '');
});

test('prose and data files, the inbox among them, get no reminder', () => {
  for (const file of ['docs/inbox.md', 'README.md', 'package.json', 'notes.txt', 'config.yml'])
    assert.equal(runHook(edit('s5', file)), '', file);
});

test('hooks.json runs the hook after Edit, Write and MultiEdit', () => {
  const config = JSON.parse(readFileSync(new URL('../kit/plugin/hooks/hooks.json', import.meta.url), 'utf8'));
  const entries: { matcher?: string; hooks: { args?: string[] }[] }[] = config.hooks.PostToolUse ?? [];
  const entry = entries.find((e) => e.hooks.some((h) => (h.args ?? []).some((a) => a.endsWith('review-after-edit.mjs'))));
  assert.ok(entry, 'no PostToolUse entry runs review-after-edit.mjs');
  for (const tool of ['Edit', 'Write', 'MultiEdit']) assert.ok(new RegExp(`^(${entry.matcher})$`).test(tool), tool);
});

// Why this test exists: the scan is the only thing between a private detail and
// a public history. If it silently stops matching, the failure is a leak that
// cannot be undone, so every pattern has a planted positive and a near-miss.
// Planted values are assembled at run time so this file never contains them.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { scanDiff, scanLine } from '../scripts/scan-public.ts';

const home = ['C:', 'Users', 'someone'].join('\\');
const options = { home, privateTerms: ['Acme' + 'Corp'] };

test('finds the home folder in its common spellings', () => {
  for (const text of [home + '\\x', home.replaceAll('\\', '/') + '/x', home.replaceAll('\\', '\\\\'), '/c/Users/someone/x']) {
    assert.ok(scanLine(text, options).includes('home path'), text);
  }
});

test("finds any user folder path, not only this machine's", () => {
  assert.ok(scanLine('see ' + ['D:', 'Users', 'other', 'file'].join('\\'), options).includes('user folder path'));
  assert.ok(scanLine('see /' + ['home', 'other', 'file'].join('/'), options).includes('user folder path'));
  assert.deepEqual(scanLine('see C:\\Users\\<you>\\file', {}), []);
});

test('finds email addresses but allows the reserved example domains', () => {
  assert.ok(scanLine('mail ' + 'jane' + '@' + 'mail.test.org', options).includes('email address'));
  assert.deepEqual(scanLine('mail jane@example.com', {}), []);
});

test('finds secret shapes', () => {
  assert.ok(scanLine('key ' + 'sk-ant-' + 'a'.repeat(20), options).includes('secret'));
  assert.ok(scanLine('ghp' + '_' + 'b'.repeat(36), options).includes('secret'));
  assert.ok(scanLine('-----BEGIN ' + 'PRIVATE KEY-----', options).includes('secret'));
});

test('finds private terms case-insensitively', () => {
  assert.ok(scanLine('worked at ' + 'acme' + 'corp', options).includes('private term'));
  assert.deepEqual(scanLine('nothing here', options), []);
});

test('reads only added lines of a diff, with their line numbers', () => {
  const planted = 'jane' + '@' + 'mail.test.org';
  const diff = ['+++ b/notes.md', '@@ -0,0 +3,2 @@', '+fine', '+' + planted, '-' + planted].join('\n');
  assert.deepEqual(scanDiff(diff, options), [{ kind: 'email address', where: 'notes.md', line: 4 }]);
});

test('the pre-commit hook refuses a commit that plants an email address', () => {
  const repo = mkdtempSync(join(tmpdir(), 'scan-hook-'));
  const hooks = mkdtempSync(join(tmpdir(), 'scan-hooks-'));
  try {
    const run = (args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: 'pipe' });
    run(['init', '-q']);
    run(['config', 'user.name', 'test']);
    run(['config', 'user.email', 'test@example.com']);
    const script = resolve('scripts/scan-public.ts').replaceAll('\\', '/');
    writeFileSync(join(hooks, 'pre-commit'), `#!/bin/sh\nexec node "${script}" --staged\n`, { mode: 0o755 });
    run(['config', 'core.hooksPath', hooks.replaceAll('\\', '/')]);
    writeFileSync(join(repo, 'clean.md'), 'nothing private\n');
    run(['add', 'clean.md']);
    run(['commit', '-q', '-m', 'clean']);
    writeFileSync(join(repo, 'leak.md'), 'reach me at ' + 'jane' + '@' + 'mail.test.org\n');
    run(['add', 'leak.md']);
    assert.throws(
      () => run(['commit', '-q', '-m', 'leak']),
      (error: { stderr?: string }) => String(error.stderr).includes('Refused: email address at leak.md:1'),
    );
  } finally {
    rmSync(repo, { recursive: true, force: true });
    rmSync(hooks, { recursive: true, force: true });
  }
});

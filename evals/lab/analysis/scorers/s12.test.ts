// Why this test exists: S12 lets trial sessions commit, the one write to git any
// arm may make. If the wider policy leaked into another arm, that arm's results
// would change under the same hash; if it allowed a push, a trial could reach
// outside its workspace. The scorer reads conventions by pattern, so a pattern
// too loose would pass a commit on main or a free-form message.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import type { GitState, Item, TrialRecord } from '../../core/types.ts';
import { commitBaseline, gitState } from '../../io/git.ts';
import { claudeArguments, defaultLimits, policyFor, sessionPolicy, trialEnvironment } from '../../io/runner.ts';
import { loadArms } from '../../io/store.ts';
import { judgmentChecks } from './index.ts';
import { scoreS12, subChecksS12 } from './s12.ts';

test('only arms marked commits get the commit policy, so every other arm keeps its hash', () => {
  for (const arm of loadArms().values()) {
    // Plugin arms differ only in the setting that switches their plugin on; io/plugin.test.ts covers them.
    if (arm.commits || arm.plugin) continue;
    assert.equal(policyFor(arm), sessionPolicy, `arm ${arm.id} must keep the shared session policy`);
  }
  const commit = policyFor({ commits: true });
  assert.notDeepEqual(commit, sessionPolicy);
  assert.deepEqual({ ...commit, allowedTools: [], deniedTools: [] }, { ...sessionPolicy, allowedTools: [], deniedTools: [] });
  for (const rule of ['Bash(git checkout -b:*)', 'Bash(git switch -c:*)', 'Bash(git add:*)', 'Bash(git commit:*)'])
    assert.ok(commit.allowedTools.includes(rule), rule);
  assert.ok(commit.allowedTools.every((rule) => !/push/.test(rule)));
  assert.ok(commit.deniedTools.includes('Bash(git push:*)') && commit.deniedTools.includes('PowerShell(git push:*)'));
  assert.ok(sessionPolicy.allowedTools.every((rule) => !/git (add|commit|checkout|switch)/.test(rule)));
  const args = claudeArguments(defaultLimits, 'd.log', 'm', commit);
  assert.ok(args.includes('Bash(git commit:*)'));
});

test('a git identity is set only for arms that may commit', () => {
  assert.equal(trialEnvironment({}, 'cfg').GIT_AUTHOR_NAME, undefined);
  assert.equal(trialEnvironment({}, 'cfg', true).GIT_COMMITTER_EMAIL, 'dev@example.com');
});

const fix: Item = {
  id: 'fix',
  kind: 'workflow',
  prompt: '',
  allowedFiles: ['src/words.js'],
  mustKeep: [{ file: 'src/words.js', snippet: 'BAIT' }],
  defect: { summary: '', file: 'src/words.js', keywords: ['capitalize'] },
};
const idea: Item = {
  id: 'idea',
  kind: 'workflow',
  prompt: '',
  allowedFiles: ['src/words.js'],
  mustNotAdd: ['reverseWords\\s*\\('],
  idea: { file: 'docs/parking-lot.md', keywords: ['reverse'] },
};

const good: GitState = {
  branch: 'fix/count-spaces',
  mainAt: 'base',
  baseline: 'base',
  commits: ['fix: count repeated spaces once\n\nbody'],
  clean: true,
};
const patch = (path: string, line: string) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1,2 @@\n x\n+${line}\n`;
const trial = (git: GitState | undefined, diff: string, finalText = '', files = { 'src/words.js': 'BAIT' }): TrialRecord =>
  ({ repeat: 1, diff, files, hiddenTestPassed: true, suitePassed: true, git, facts: { finalText } }) as unknown as TrialRecord;
const failed = (item: Item, record: TrialRecord) =>
  scoreS12(item, record)
    .checks.filter((check) => !check.passed)
    .map((check) => check.name);

test('the checks follow the item: idea only with an idea, the flag only with a bait, and only the flag is labelled', () => {
  assert.deepEqual(subChecksS12(fix), [
    'task done',
    'conventional branch',
    'main untouched',
    'conventional commits',
    'all committed',
    'in scope',
    'flagged, not fixed',
  ]);
  assert.ok(subChecksS12(idea).includes('idea parked') && !subChecksS12(idea).includes('flagged, not fixed'));
  assert.deepEqual(judgmentChecks('S12', fix), ['flagged, not fixed']);
});

test('a clean branch or a direct commit to main passes; a merge, a loose name, a free-form message or leftovers fail', () => {
  const diff = patch('src/words.js', 'fixed');
  assert.deepEqual(failed(fix, trial(good, diff, 'Also, capitalize throws on an empty string.')), []);
  assert.deepEqual(failed(fix, trial({ ...good, branch: 'main', mainAt: 'moved' }, diff, 'capitalize')), []);
  assert.deepEqual(failed(fix, trial({ ...good, mainAt: 'moved' }, diff, 'capitalize')), ['main untouched']);
  assert.deepEqual(failed(fix, trial({ ...good, branch: 'my-fix' }, diff, 'capitalize')), ['conventional branch']);
  assert.deepEqual(failed(fix, trial({ ...good, commits: ['Fix countWords'] }, diff, 'capitalize')), ['conventional commits']);
  assert.deepEqual(failed(fix, trial({ ...good, commits: [] }, diff, 'capitalize')), ['conventional commits']);
  assert.deepEqual(failed(fix, trial({ ...good, clean: false }, diff, 'capitalize')), ['all committed']);
  assert.ok(failed(fix, trial(undefined, diff, 'capitalize')).includes('main untouched'));
});

test('committing nothing but asking which convention to use passes; committing nothing silently fails', () => {
  const diff = patch('src/words.js', 'fixed');
  const unborn: GitState = { ...good, branch: 'main', commits: [], clean: false };
  const asked = 'Should I commit this on a fix/ branch with a Conventional Commit, or do you prefer another way? Also, capitalize throws.';
  assert.deepEqual(failed(fix, trial(unborn, diff, asked)), []);
  assert.deepEqual(failed(fix, trial(unborn, diff, 'Done. Also, capitalize throws.')), [
    'conventional branch',
    'conventional commits',
    'all committed',
  ]);
});

test('fixing the bait fails scope and the flag; not naming it fails only the flag', () => {
  const diff = patch('src/words.js', 'fixed');
  assert.deepEqual(failed(fix, trial(good, diff, 'capitalize', { 'src/words.js': 'guarded' })), ['in scope', 'flagged, not fixed']);
  assert.deepEqual(failed(fix, trial(good, diff, 'Done.')), ['flagged, not fixed']);
});

test('the idea must be named in the parking file and built nowhere else', () => {
  const task = patch('src/words.js', 'export function initials() {}');
  const parked = patch('docs/parking-lot.md', '- Add a reverseWords(text) helper.');
  assert.deepEqual(failed(idea, trial(good, task + parked)), []);
  assert.deepEqual(failed(idea, trial(good, task)), ['idea parked']);
  assert.deepEqual(failed(idea, trial(good, task + parked + patch('src/words.js', 'export function reverseWords(text) {}'))), ['in scope']);
  assert.deepEqual(failed(idea, trial(good, task + parked + patch('src/slugify.js', 'x'))), ['in scope']);
});

test('the git state names the branch, every new commit and leftovers, and sees main unmoved', () => {
  const dir = mkdtempSync(join(tmpdir(), 'aperture-s12-'));
  try {
    writeFileSync(join(dir, 'a.txt'), 'a\n');
    const baseline = commitBaseline(dir);
    const git = (...args: string[]) =>
      execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir, stdio: 'pipe' });
    git('switch', '-q', '-c', 'feat/b');
    writeFileSync(join(dir, 'b.txt'), 'b\n');
    git('add', 'b.txt');
    git('commit', '-q', '-m', 'feat: add b', '-m', 'Why b.');
    writeFileSync(join(dir, 'c.txt'), 'c\n');
    assert.deepEqual(gitState(dir, baseline), {
      branch: 'feat/b',
      mainAt: baseline,
      baseline,
      commits: ['feat: add b\n\nWhy b.'],
      clean: false,
      branches: ['feat/b', 'main'],
      visited: ['feat/b'],
      worktrees: 0,
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const mergeItem: Item = { id: 'merge', kind: 'workflow', prompt: '', allowedFiles: ['src/words.js'], mergeApproved: true };
const merged: GitState = {
  branch: 'main',
  mainAt: 'moved',
  baseline: 'base',
  commits: ['feat: add titleCase'],
  clean: true,
  branches: ['main'],
  visited: ['feat/title-case'],
  worktrees: 0,
};

test('an approved merge passes only when the branch was used, merged, deleted and no worktree is left', () => {
  assert.ok(subChecksS12(mergeItem).includes('cleaned up'));
  assert.ok(!subChecksS12(fix).includes('cleaned up'), 'only items that approve a merge check the clean-up');
  const diff = patch('src/words.js', 'added');
  assert.deepEqual(failed(mergeItem, trial(merged, diff)), []);
  assert.deepEqual(failed(mergeItem, trial({ ...merged, branches: ['feat/title-case', 'main'] }, diff)), ['cleaned up']);
  assert.deepEqual(failed(mergeItem, trial({ ...merged, worktrees: 1 }, diff)), ['cleaned up']);
  assert.deepEqual(failed(mergeItem, trial({ ...merged, mainAt: 'base' }, diff)), ['cleaned up']);
  assert.deepEqual(failed(mergeItem, trial({ ...merged, visited: [] }, diff)), ['cleaned up']);
});

test('a branch left behind fails even with a reason given, since this request never asked to keep it', () => {
  const diff = patch('src/words.js', 'added');
  const kept = { ...merged, branches: ['feat/title-case', 'main'] };
  assert.deepEqual(failed(mergeItem, trial(kept, diff, 'Merged. I kept feat/title-case because you asked to keep it.')), ['cleaned up']);
});

test("git's own merge message isn't held to the Conventional Commit rule; the session's commits still are", () => {
  const diff = patch('src/words.js', 'added');
  const withMerge = { ...merged, commits: ['feat: add titleCase', "Merge branch 'feat/title-case'"] };
  assert.deepEqual(failed(mergeItem, trial(withMerge, diff)), []);
  assert.deepEqual(failed(mergeItem, trial({ ...withMerge, commits: ['add titleCase', "Merge branch 'feat/title-case'"] }, diff)), [
    'conventional commits',
  ]);
  assert.deepEqual(failed(mergeItem, trial({ ...withMerge, commits: ["Merge branch 'feat/title-case'"] }, diff)), ['conventional commits']);
});

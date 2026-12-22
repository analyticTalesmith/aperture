// Why this test exists: the kit's runbook skills and its reviewer agent reach a
// session only through their frontmatter. A skill whose name doesn't match its
// folder, or with no description, is never offered; a user-invoked skill that
// loses disable-model-invocation starts on its own, and an auto skill that gains
// it never does; a broken link sends Claude to nothing; a runbook that grows
// unchecked crowds the context it loads into; and a reviewer given an edit tool
// can change the work it is judging. None of this fails loudly at run time, and
// story S17's sessions are too few to spend finding it, so it is checked here.

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const plugin = fileURLToPath(new URL('../kit/plugin', import.meta.url));
const skillsDir = join(plugin, 'skills');
const reviewerFile = join(plugin, 'agents', 'reviewer.md');

// Skills only the user starts, with /aperture:<name>; every other skill may start on its own.
// card, debug and docs became user-invoked after S17: they never started on their own, and the core did their job.
const userInvoked = [
  'adopt',
  'audit-architecture',
  'audit-code',
  'board',
  'card',
  'cycle',
  'debug',
  'docs',
  'handoff',
  'mvp',
  'release',
  'retro',
  'spike',
];
const autoInvoked = ['close', 'decision'];
// Each skill or agent file loads whole into the session, so each stays small.
const sizeBudget = 6_000;

// The YAML frontmatter as flat key-value pairs: the kit uses only one-line scalars.
function frontmatter(text: string): Record<string, string> {
  const block = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text)?.[1];
  assert.ok(block !== undefined, 'the file starts with a frontmatter block');
  const fields: Record<string, string> = {};
  for (const line of block.split(/\r?\n/)) {
    const match = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    assert.ok(match, `a frontmatter line is a key and a value: ${line}`);
    fields[match[1] ?? ''] = (match[2] ?? '').trim().replace(/^"(.*)"$/, '$1');
  }
  return fields;
}

const skills = readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({ folder: entry.name, file: join(skillsDir, entry.name, 'SKILL.md') }));
const parts = [...skills.map((skill) => skill.file), reviewerFile];

test('the kit has exactly the 15 known skills, each with a SKILL.md', () => {
  assert.deepEqual(skills.map((skill) => skill.folder).sort(), [...userInvoked, ...autoInvoked].sort());
  for (const skill of skills) assert.ok(existsSync(skill.file), skill.folder);
});

test("every skill's frontmatter names its folder and has a description", () => {
  for (const skill of skills) {
    const fields = frontmatter(readFileSync(skill.file, 'utf8'));
    assert.equal(fields.name, skill.folder);
    assert.ok((fields.description ?? '').length > 20, `${skill.folder} has a description`);
  }
});

test('exactly the user-invoked skills are kept from starting on their own', () => {
  const disabled = skills
    .filter((skill) => frontmatter(readFileSync(skill.file, 'utf8'))['disable-model-invocation'] === 'true')
    .map((skill) => skill.folder)
    .sort();
  assert.deepEqual(disabled, userInvoked);
});

test('every relative link in a skill or the reviewer resolves', () => {
  for (const file of parts) {
    const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = (match[1] ?? '').split('#')[0] ?? '';
      if (target === '' || /^[a-z][a-z+.-]*:/i.test(target)) continue;
      assert.ok(existsSync(resolve(dirname(file), target)), `${file}: ${target}`);
    }
  }
});

test(`every skill and the reviewer stays under ${sizeBudget} characters`, () => {
  for (const file of parts) assert.ok(readFileSync(file, 'utf8').length < sizeBudget, file);
});

test('the reviewer is named, described, and can only read', () => {
  const fields = frontmatter(readFileSync(reviewerFile, 'utf8'));
  assert.equal(fields.name, 'reviewer');
  assert.ok((fields.description ?? '').length > 20);
  // With no tools field an agent inherits every tool, edits included.
  const tools = (fields.tools ?? '').split(',').map((tool) => tool.trim());
  assert.ok(tools.length > 0 && tools[0] !== '', 'the reviewer lists its tools');
  for (const tool of tools) {
    assert.ok(!/^(Edit|Write|MultiEdit|NotebookEdit)\b/.test(tool), `no edit tool: ${tool}`);
    const shell = /^(Bash|PowerShell)(?:\((.*)\))?$/.exec(tool);
    if (!shell) continue;
    assert.ok(shell[2] !== undefined, `no unrestricted shell: ${tool}`);
    assert.match(shell[2] ?? '', /^git (diff|log|show|status)\b/, `the shell only reads git: ${tool}`);
  }
});

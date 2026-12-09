// Why this test exists: the docs check is the guard that keeps records and
// links honest. If it silently stopped flagging a missing section or a broken
// link, docs would rot with a green build, so each rule has a failing case.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anchorOf, checkDiagram, checkLinks, checkRecord, checkTestReason, requiredSections } from '../scripts/docs-check.ts';

const goodRecord = [
  '# 0002. Something',
  '',
  'Status: accepted',
  'Date: 2026-12-08 · Revisit when: later · Confidence: high',
  'Door: two-way',
  '',
  ...requiredSections.flatMap((section) => [
    `## ${section}`,
    section === 'Options I considered' ? '- **Do nothing:** no.' : '- Bad: a cost.',
    '',
  ]),
].join('\n');

test('a complete record passes', () => {
  assert.deepEqual(checkRecord('r.md', goodRecord, '0002', new Set(['0001', '0002'])), []);
});

test('a record missing a section, a cost or "do nothing" fails', () => {
  const messages = (text: string) => checkRecord('r.md', text, '0002', new Set()).map((problem) => problem.message);
  assert.ok(messages(goodRecord.replace('## Advice received', '## Advice')).includes('missing section "Advice received"'));
  assert.ok(messages(goodRecord.replaceAll('- Bad: ', '- Good: ')).some((message) => message.includes('Bad:')));
  assert.ok(messages(goodRecord.replace('**Do nothing', '**Wait')).some((message) => message.includes('Do nothing')));
  assert.ok(messages(goodRecord.replace('Status: accepted', 'Status: superseded by 0009')).some((message) => message.includes('0009')));
  assert.ok(messages(goodRecord.replace('# 0002.', '# 0003.')).some((message) => message.includes('title')));
});

test('diagrams need a title, a scope and a key', () => {
  const good = '# C4 thing\n\nScope: all.\n\n```mermaid\nflowchart TB\n```\n\n## Key\n\n| a | b |\n';
  assert.deepEqual(checkDiagram('d.md', good), []);
  assert.equal(checkDiagram('d.md', good.replace('## Key', '## Notes')).length, 1);
  assert.equal(checkDiagram('d.md', good.replace('Scope: all.', '')).length, 1);
  assert.deepEqual(checkDiagram('d.md', '# no diagram here'), []);
});

test('links must resolve, including heading anchors', () => {
  const files: Record<string, string> = { 'docs/a.md': '## Action risk tiers\n', 'docs/b.md': '' };
  const read = (path: string) => files[path.replaceAll('\\', '/')] ?? null;
  assert.deepEqual(checkLinks('docs/b.md', '[x](a.md#action-risk-tiers) [y](https://example.com) `[z](nowhere.md)`', read), []);
  assert.equal(checkLinks('docs/b.md', '[x](missing.md)', read).length, 1);
  assert.equal(checkLinks('docs/b.md', '[x](a.md#no-such-heading)', read).length, 1);
});

test('anchors follow GitHub: lower case, punctuation dropped, spaces to hyphens', () => {
  assert.equal(anchorOf('Decision records'), 'decision-records');
  assert.equal(anchorOf('0001. The ladder, and more'), '0001-the-ladder-and-more');
});

test('kept tests must state why they exist', () => {
  assert.deepEqual(checkTestReason('t.test.ts', '// Why this test exists: x'), []);
  assert.equal(checkTestReason('t.test.ts', 'import x').length, 1);
});

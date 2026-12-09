// Docs check: the parts of the writing and record rules a script can verify.
// Docs rot quietly. A broken link or a record missing its cost section is
// cheap to catch on every commit and expensive to find a year later.
// Content quality (the review checklist) stays a human review.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

export const requiredSections = [
  'Decision',
  'The problem',
  'What mattered',
  'Options I considered',
  'Consequences',
  'How I check it',
  'Advice received',
  'Prediction and result',
  'Links',
];
const statuses = /^Status: (proposed|accepted|confirmed|re-evaluate|rejected|deprecated|superseded by (\d{4}))$/m;

export type Problem = { file: string; message: string };

// GitHub's heading anchors: lower case, punctuation dropped, spaces to hyphens.
export function anchorOf(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

export function headingsOf(markdown: string): string[] {
  return [...withoutCode(markdown).matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => anchorOf(match[1] ?? ''));
}

function withoutCode(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

export function linksOf(markdown: string): string[] {
  return [...withoutCode(markdown).matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1] ?? '');
}

export function checkRecord(file: string, text: string, number: string, existing: ReadonlySet<string>): Problem[] {
  const problems: Problem[] = [];
  if (!new RegExp(`^# ${number}\\. \\S`).test(text)) problems.push({ file, message: `title must start with "# ${number}."` });
  const status = statuses.exec(text);
  if (!status) problems.push({ file, message: 'missing or unknown Status line' });
  else if (status[2] && !existing.has(status[2])) problems.push({ file, message: `superseded by ${status[2]}, which does not exist` });
  if (!/^Date: \d{4}-\d{2}-\d{2} · Revisit when: .+ · Confidence: (high|medium|low)$/m.test(text)) {
    problems.push({ file, message: 'missing Date, Revisit when or Confidence line' });
  }
  if (!/^Door: (one-way|two-way)$/m.test(text)) problems.push({ file, message: 'missing Door line' });
  const headings = [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]?.trim());
  let last = -1;
  for (const section of requiredSections) {
    const at = headings.indexOf(section);
    if (at < 0) problems.push({ file, message: `missing section "${section}"` });
    else if (at < last) problems.push({ file, message: `section "${section}" is out of order` });
    else last = at;
  }
  if (!/^- Bad: /m.test(text)) problems.push({ file, message: 'Consequences need at least one "Bad:" line' });
  if (!/\*\*Do nothing/.test(text)) problems.push({ file, message: 'Options must include "Do nothing"' });
  return problems;
}

export function checkDiagram(file: string, text: string): Problem[] {
  if (!text.includes('```mermaid')) return [];
  const problems: Problem[] = [];
  if (!/^# \S/m.test(text)) problems.push({ file, message: 'diagram needs a title' });
  if (!/^Scope: \S/m.test(text)) problems.push({ file, message: 'diagram needs a "Scope:" line' });
  if (!/^## Key\s*\n+\|/m.test(text)) problems.push({ file, message: 'diagram needs a "## Key" table' });
  return problems;
}

export function checkLinks(file: string, text: string, read: (path: string) => string | null): Problem[] {
  const problems: Problem[] = [];
  for (const link of linksOf(text)) {
    if (/^[a-z]+:/i.test(link)) continue;
    const [target = '', anchor] = link.split('#');
    const path = target === '' ? file : normalize(join(dirname(file), decodeURIComponent(target)));
    const content = read(path);
    if (content === null) {
      problems.push({ file, message: `broken link: ${link}` });
      continue;
    }
    if (anchor && path.endsWith('.md') && !headingsOf(content).includes(anchor))
      problems.push({ file, message: `missing anchor: ${link}` });
  }
  return problems;
}

export function checkTestReason(file: string, text: string): Problem[] {
  return /^\/\/ Why this test exists:/.test(text) ? [] : [{ file, message: 'a kept test file must open with "// Why this test exists:"' }];
}

function trackedFiles(): string[] {
  const listed = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' });
  return listed.split('\n').filter(Boolean);
}

function main(): number {
  const files = trackedFiles();
  const read = (path: string) => {
    const unix = path.replaceAll('\\', '/');
    if (files.includes(unix) && existsSync(path)) return readFileSync(path, 'utf8');
    if (files.some((file) => file.startsWith(`${unix.replace(/\/$/, '')}/`))) return '';
    return null;
  };
  const problems: Problem[] = [];
  const records = files.filter((file) => /^docs\/decisions\/\d{4}-[a-z0-9-]+\.md$/.test(file)).sort();
  const numbers = new Set(records.map((file) => file.slice('docs/decisions/'.length, 'docs/decisions/'.length + 4)));
  records.forEach((file, index) => {
    const number = String(index + 1).padStart(4, '0');
    if (!file.startsWith(`docs/decisions/${number}-`))
      problems.push({ file, message: `expected record ${number} here: numbers must run with no gaps` });
    problems.push(...checkRecord(file, readFileSync(file, 'utf8'), file.slice(15, 19), numbers));
  });
  const index = read('docs/decisions/README.md') ?? '';
  for (const file of records) {
    if (!index.includes(`(${file.slice('docs/decisions/'.length)})`)) problems.push({ file, message: 'not listed in the decision index' });
  }
  for (const file of files.filter((name) => name.endsWith('.md') && !name.startsWith('evals/fixtures/'))) {
    const text = readFileSync(file, 'utf8');
    problems.push(...checkLinks(file, text, read), ...checkDiagram(file, text));
  }
  for (const file of files.filter((name) => name.endsWith('.test.ts'))) problems.push(...checkTestReason(file, readFileSync(file, 'utf8')));
  for (const problem of problems) process.stderr.write(`${problem.file}: ${problem.message}\n`);
  process.stdout.write(problems.length === 0 ? `Docs check passed: ${records.length} records, ${files.length} files.\n` : '');
  return problems.length === 0 ? 0 : 1;
}

if (import.meta.main) process.exitCode = main();

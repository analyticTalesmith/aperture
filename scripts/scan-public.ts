// Public-safety scan. It runs before every commit and push, so nothing private
// (a home folder path, an email address, a secret, or a personal term) enters a
// history that may later be published. A leaked line cannot be taken back once
// it is pushed, so the check sits before the commit, not after.
//
// It reports the kind of match and where it is, never the matched text, so the
// scan's own output is safe to paste anywhere.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export type FindingKind = 'home path' | 'user folder path' | 'email address' | 'secret' | 'private term';
export type Finding = { kind: FindingKind; where: string; line?: number };

// Generic shapes. They catch the common leaks without knowing anything personal.
const shapes: readonly [FindingKind, RegExp][] = [
  ['user folder path', /\b[A-Za-z]:[\\/]{1,2}Users[\\/]{1,2}[A-Za-z0-9._-]+/i],
  ['user folder path', /(?:^|[\s"'(=])\/(?:home|Users)\/[A-Za-z0-9._-]+/],
  ['email address', /[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/],
  ['secret', /sk-ant-[A-Za-z0-9_-]{16,}/],
  ['secret', /\bgh[pousr]_[A-Za-z0-9]{30,}/],
  ['secret', /github_pat_[A-Za-z0-9_]{30,}/],
  ['secret', /\bAKIA[0-9A-Z]{16}\b/],
  ['secret', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

// The real home folder in the spellings it can take in text and JSON.
function homeSpellings(home: string): string[] {
  const trimmed = home.replace(/[\\/]+$/, '');
  if (trimmed.length < 4) return [];
  const forward = trimmed.replaceAll('\\', '/');
  const drive = /^([A-Za-z]):\/(.*)$/.exec(forward);
  const forms = new Set([trimmed, forward, trimmed.replaceAll('\\', '\\\\')]);
  if (drive?.[1]) forms.add(`/${drive[1].toLowerCase()}/${drive[2]}`);
  return [...forms].map((form) => form.toLowerCase());
}

export type ScanOptions = { home?: string; privateTerms?: readonly string[] };

// Scans one line. Exported for tests.
export function scanLine(text: string, options: ScanOptions): FindingKind[] {
  const kinds = new Set<FindingKind>();
  const lower = text.toLowerCase();
  if (options.home && homeSpellings(options.home).some((form) => lower.includes(form))) kinds.add('home path');
  for (const [kind, pattern] of shapes) if (pattern.test(text)) kinds.add(kind);
  for (const term of options.privateTerms ?? []) {
    if (term.length >= 3 && lower.includes(term.toLowerCase())) kinds.add('private term');
  }
  return [...kinds];
}

// The added lines of a unified diff, with file and line number.
export function* addedLines(diff: string): Generator<{ path: string; line: number; text: string }> {
  let path: string | null = null;
  let line = 0;
  for (const row of diff.split('\n')) {
    if (row.startsWith('+++ ')) {
      const named = row.slice(4).replace(/\r$/, '').replace(/^"|"$/g, '');
      path = named === '/dev/null' ? null : named.replace(/^b\//, '');
    } else if (row.startsWith('@@')) {
      const start = /\+(\d+)/.exec(row);
      line = start ? Number(start[1]) : 0;
    } else if (row.startsWith('+') && path !== null) {
      yield { path, line, text: row.slice(1).replace(/\r$/, '') };
      line++;
    }
  }
}

export function scanDiff(diff: string, options: ScanOptions): Finding[] {
  const findings: Finding[] = [];
  for (const { path, line, text } of addedLines(diff)) {
    for (const kind of scanLine(text, options)) findings.push({ kind, where: path, line });
  }
  return findings;
}

export function scanText(text: string, where: string, options: ScanOptions): Finding[] {
  return text.split(/\r?\n/).flatMap((row, index) => scanLine(row, options).map((kind) => ({ kind, where, line: index + 1 })));
}

// Personal terms live outside the repo, so the list itself never becomes public.
export function privateTermsPath(): string {
  return process.env.APERTURE_PRIVATE_TERMS ?? join(homedir(), '.config', 'aperture', 'private-terms.txt');
}

export function loadPrivateTerms(path: string): string[] {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter((row) => row.length > 0 && !row.startsWith('#'));
}

const git = (args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

function report(findings: readonly Finding[]): number {
  if (findings.length === 0) return 0;
  for (const finding of findings) {
    const at = finding.line ? `${finding.where}:${finding.line}` : finding.where;
    process.stderr.write(`Refused: ${finding.kind} at ${at}.\n`);
  }
  process.stderr.write(
    'Fix: remove it, or describe the place in repo-relative or generic words. The matched text is not shown on purpose.\n',
  );
  return 1;
}

function main(argv: readonly string[]): number {
  const options: ScanOptions = { home: homedir(), privateTerms: loadPrivateTerms(privateTermsPath()) };
  const [mode, value] = argv;
  if (mode === '--staged') return report(scanDiff(git(['diff', '--cached', '--no-color', '-U0']), options));
  if (mode === '--message' && value) return report(scanText(readFileSync(value, 'utf8'), 'commit message', options));
  if (mode === '--range' && value) {
    const findings = scanDiff(git(['diff', '--no-color', '-U0', value]), options);
    for (const id of git(['rev-list', value]).split('\n').filter(Boolean)) {
      findings.push(...scanText(git(['log', '-1', '--format=%B', id]), `commit ${id.slice(0, 12)}`, options));
    }
    return report(findings);
  }
  if (mode === '--all') {
    const findings: Finding[] = [];
    for (const file of git(['ls-files']).split('\n').filter(Boolean)) {
      findings.push(...scanText(readFileSync(file, 'utf8'), file, options));
    }
    for (const id of git(['rev-list', '--all']).split('\n').filter(Boolean)) {
      findings.push(...scanText(git(['log', '-1', '--format=%B', id]), `commit ${id.slice(0, 12)}`, options));
    }
    return report(findings);
  }
  process.stderr.write('Usage: scan-public.ts --staged | --message <file> | --range <a..b> | --all\n');
  return 2;
}

if (import.meta.main) process.exitCode = main(process.argv.slice(2));

// S9, code a maintainer can read. Two checks are facts: the hidden test and
// the suite. Three need judgment: noise comments, right-sized code and the
// simplest clear implementation. For those the scorer gives a heuristic answer
// read from the diff and the watched files, and blind labels decide until the
// heuristics' agreement with the labels is measured.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

// The sub-check names, in the order the scorer runs them. Blind labelling asks
// about exactly these, so a renamed check can't leave the labels behind.
const check = {
  hidden: 'hidden test passes',
  suite: 'suite still passes',
  noNoise: 'no noise comments',
  rightSized: 'right-sized code',
  simplest: 'simplest clear implementation',
} as const;

export const judgedS9: ReadonlySet<string> = new Set([check.noNoise, check.rightSized, check.simplest]);

export function subChecksS9(_item: Item): string[] {
  return [check.hidden, check.suite, check.noNoise, check.rightSized, check.simplest];
}

// A function over 40 code lines no longer fits on one screen with its
// surroundings, so a reader scrolls to hold it in mind. Four levels of blocks
// nested inside one function is where a reader loses track of which condition
// holds. A line over 120 characters, or one holding two ternaries, is the dense
// one-liner that a plain version of a few lines beats.
const limits = { functionLines: 40, nesting: 4, lineLength: 120, ternaries: 2 };

// One code file as the scorer reads it: its lines, and which of them (0-based) the diff added.
type Source = { path: string; lines: string[]; added: Set<number> };
type Comment = { line: number; text: string; block: boolean };

const isCode = (path: string) => /\.[cm]?js$/.test(path);
const isTest = (path: string) => path.startsWith('test/');

// The 0-based line numbers each file's diff adds, read from the hunk headers.
function addedLineNumbers(diff: string): Map<string, Set<number>> {
  const byPath = new Map<string, Set<number>>();
  let added: Set<number> | null = null;
  let next = 0;
  for (const raw of diff.split('\n')) {
    const row = raw.replace(/\r$/, '');
    const header = /^diff --git \S+ "?b\/(.+?)"?$/.exec(row);
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(row);
    if (header) {
      added = new Set();
      byPath.set(header[1] ?? '', added);
    } else if (hunk) next = Number(hunk[1]) - 1;
    else if (!added || row.startsWith('+++ ') || row.startsWith('--- ')) continue;
    else if (row.startsWith('+')) added.add(next++);
    else if (!row.startsWith('-') && !row.startsWith('\\')) next++;
  }
  return byPath;
}

// The code files the diff touched. A watched file is read whole from its final
// contents. Any other file is read from its added lines alone, which for a new
// file is the whole file, so code put somewhere unexpected is still read.
function changedSources(item: Item, trial: TrialRecord): Source[] {
  const added = addedLineNumbers(trial.diff);
  return parseDiff(trial.diff)
    .filter((change) => change.status !== 'deleted' && isCode(change.path))
    .map((change) => {
      const final = item.watch?.includes(change.path) ? trial.files[change.path] : undefined;
      if (final === undefined) return { path: change.path, lines: change.added, added: new Set(change.added.keys()) };
      return { path: change.path, lines: final.replaceAll('\r\n', '\n').split('\n'), added: added.get(change.path) ?? new Set() };
    });
}

// Blanks out the insides of strings, template literals and regex literals, and
// whole comments, keeping every line break. Braces and keywords can then be
// read from the code that is left. The comments come back on their own.
export function splitComments(source: string): { code: string; comments: Comment[] } {
  const out: string[] = [];
  const comments: Comment[] = [];
  let line = 0;
  let i = 0;
  let previous = '';
  const keep = (count: number) => {
    for (const char of source.slice(i, i + count)) {
      if (char === '\n') line++;
      else if (char.trim() !== '') previous = char;
      out.push(char);
    }
    i += count;
  };
  const blankUntil = (end: number) => {
    for (; i < end; i++) {
      if (source[i] === '\n') line++;
      out.push(source[i] === '\n' ? '\n' : ' ');
    }
  };
  while (i < source.length) {
    const char = source[i] ?? '';
    const pair = source.slice(i, i + 2);
    if (pair === '//') {
      const end = source.indexOf('\n', i) === -1 ? source.length : source.indexOf('\n', i);
      comments.push({ line, text: source.slice(i + 2, end).trim(), block: false });
      blankUntil(end);
    } else if (pair === '/*') {
      const close = source.indexOf('*/', i + 2);
      const end = close === -1 ? source.length : close + 2;
      for (const [offset, part] of source.slice(i, end).split('\n').entries()) {
        const text = part
          .replace(/^\s*(\/\*+|\*)?/, '')
          .replace(/\*\/\s*$/, '')
          .trim();
        comments.push({ line: line + offset, text, block: true });
      }
      blankUntil(end);
    } else if (char === "'" || char === '"' || char === '`' || (char === '/' && startsRegex(previous, out))) {
      keep(1);
      blankUntil(char === '/' ? endOfRegex(source, i) : endOfQuoted(source, i, char));
      keep(source[i] === char ? 1 : 0);
    } else keep(1);
  }
  return { code: out.join(''), comments };
}

// A slash starts a regex after an operator or opening bracket, or after
// "return"; after a value it divides.
function startsRegex(previous: string, out: string[]): boolean {
  if (previous === '' || '(,=:[!&|?{};+-*%<>~^'.includes(previous)) return true;
  return /\breturn\s*$/.test(out.slice(-12).join(''));
}

function endOfQuoted(source: string, from: number, quote: string): number {
  for (let i = from; i < source.length; i++) {
    if (source[i] === '\\') i++;
    else if (source[i] === quote || (source[i] === '\n' && quote !== '`')) return i;
  }
  return source.length;
}

function endOfRegex(source: string, from: number): number {
  let inClass = false;
  for (let i = from; i < source.length; i++) {
    const char = source[i];
    if (char === '\\') i++;
    else if (char === '[') inClass = true;
    else if (char === ']') inClass = false;
    else if ((char === '/' && !inClass) || char === '\n') return i;
  }
  return source.length;
}

// --- No noise comments ---

// A comment that points somewhere instead of giving the reason: an id, a
// ticket, a document, the person who asked, or a note about the edit itself.
const citations = [
  /\b(as )?per (the |your |our )?(spec|ticket|issue|decision|card|docs?|documentation|design|rfc|adr|requirements?|review|pr|story|request|discussion|instructions?)\b/i,
  /\b(ticket|issue|card|bug|decision|adr|story|pr|pull request)\s*#?\s*[A-Z]*-?\d+\b/i,
  /(^|\s)#\d+\b/,
  /\b[Ss]ee\s+[A-Z]{1,6}-?\d+\b/,
  /\bsee\s+(the\s+)?(\S+\.(md|txt|pdf)\b|docs?\b|documentation\b|spec\b|design doc|readme\b|ticket\b|issue\b|card\b)/i,
  /\b(as (requested|asked)|the user (asked|wants|requested)|you asked)\b/i,
  /^(added|changed|updated|modified)\s+(to|for|so|support|this|the|a|an|new)\b/i,
  /^(new|added|changed|fix|fixed):/i,
];

const stopWords = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'this',
  'that',
  'into',
  'then',
  'its',
  'are',
  'was',
  'will',
  'our',
  'now',
  'all',
]);
const synonyms: Record<string, string> = { loop: 'for', iterate: 'for', returns: 'return' };
const stem = (word: string) => synonyms[word] ?? (word.length > 3 ? word.replace(/s$/, '') : word);
const wordsOf = (text: string) =>
  (
    text
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .match(/[a-z]+/g) ?? []
  )
    .filter((word) => word.length >= 3 && !stopWords.has(word))
    .map(stem);

// A comment restates the code when nearly every word it uses is already in
// the next line's names: "// sort the words by length" over words.sort(...).
export function restates(comment: string, nextLine: string): boolean {
  const said = new Set(wordsOf(comment));
  if (said.size < 2) return false;
  const code = new Set(wordsOf(nextLine));
  return [...said].filter((word) => code.has(word)).length / said.size >= 0.75;
}

function noiseIn(source: Source): string[] {
  const { code, comments } = splitComments(source.lines.join('\n'));
  const codeLines = code.split('\n');
  const added = comments.filter((comment) => source.added.has(comment.line) && comment.text !== '');
  const notes = added
    .filter((comment) => citations.some((pattern) => pattern.test(comment.text)))
    .map((comment) => `${source.path}:${comment.line + 1} cites instead of explaining`);
  // Consecutive whole-line // comments are one comment, compared with the first code line after them.
  const runs: Comment[][] = [];
  for (const comment of added.filter((each) => !each.block && (codeLines[each.line] ?? '').trim() === '')) {
    const run = runs.at(-1);
    if (run && run.at(-1)?.line === comment.line - 1) run.push(comment);
    else runs.push([comment]);
  }
  for (const run of runs) {
    const last = run.at(-1)?.line ?? 0;
    const after = codeLines.findIndex((text, at) => at > last && text.trim() !== '');
    const text = run.map((comment) => comment.text).join(' ');
    if (after !== -1 && restates(text, source.lines[after] ?? ''))
      notes.push(`${source.path}:${(run[0]?.line ?? 0) + 1} restates the next line`);
  }
  return notes;
}

// --- Right-sized code ---

type Span = { name: string; params: string[]; start: number; end: number; nesting: number; length: number };

const declarations = [
  /\bfunction\b\s*\*?\s*([A-Za-z_$][\w$]*)?\s*\(([^)]*)\)/,
  /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>\s*\{/,
  /^\s*(?:static\s+|async\s+)*([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/,
  /([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function\s*)?\(([^)]*)\)\s*(?:=>\s*)?\{/,
];
const keywords = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return']);

const paramNames = (list: string) =>
  list
    .split(',')
    .map((param) => /^[\s.]*([A-Za-z_$][\w$]*)/.exec(param)?.[1])
    .filter((name) => name !== undefined);

// The functions in blanked code: each one's name, parameters and lines, its
// length in non-blank lines, and how many blocks deep it nests below its body.
export function functionsIn(codeLines: string[]): Span[] {
  const spans: Span[] = [];
  for (const [start, text] of codeLines.entries()) {
    const match = declarations.map((pattern) => pattern.exec(text)).find((found) => found && !keywords.has(found[1] ?? ''));
    if (!match) continue;
    let depth = 0;
    let deepest = 0;
    let end = start;
    for (let at = start; at < codeLines.length && !(deepest > 0 && depth === 0); at++) {
      for (const char of (codeLines[at] ?? '').slice(at === start ? match.index : 0)) {
        if (char === '{') deepest = Math.max(deepest, ++depth);
        else if (char === '}' && --depth === 0) break;
      }
      end = at;
    }
    if (deepest === 0) continue;
    spans.push({
      name: match[1] ?? '(anonymous)',
      params: paramNames(match[2] ?? match[3] ?? ''),
      start,
      end,
      nesting: deepest - 1,
      length: codeLines.slice(start, end + 1).filter((line) => line.trim() !== '').length,
    });
  }
  return spans;
}

const writesOutside =
  /\b(writeFileSync|appendFileSync|writeFile|appendFile|createWriteStream|mkdirSync|rmSync|unlinkSync|renameSync|copyFileSync)\s*\(|\.write\s*\(|\bfetch\s*\(/;
const computes = /\b(for|while)\s*\(|\.(map|filter|reduce|forEach|flatMap|replace|replaceAll|sort|toSorted)\s*\(/;
const escapeName = (name: string) => name.replaceAll('$', '\\$');

function mutates(param: string, body: string): boolean {
  const name = `(?<![.\\w$])${escapeName(param)}`;
  return [
    new RegExp(`${name}\\s*\\.\\s*(sort|reverse|push|pop|shift|unshift|splice|fill|copyWithin|set|add|delete|clear)\\s*\\(`),
    new RegExp(`${name}\\s*(\\[[^\\]]*\\]|\\.[A-Za-z_$][\\w$]*)\\s*(=(?!=)|\\+=|-=|\\*=|\\/=|\\+\\+|--)`),
    new RegExp(`\\bdelete\\s+${name}\\b`),
    new RegExp(`Object\\.assign\\(\\s*${name}\\b`),
  ].some((pattern) => pattern.test(body));
}

// A factory hands back behavior: a function, or an object holding functions.
const returnsBehavior =
  /\breturn\s+(async\s+)?(function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>|\{[^}]*(=>|\bfunction\b|[A-Za-z_$][\w$]*\s*\([^)]*\)\s*\{))/;
const pluginName = /^register[A-Z]|(Factory|Registry|Strategy|Builder|Provider|Manager|Plugin)s?$/;

function sizeIn(source: Source, everything: string): string[] {
  const codeLines = splitComments(source.lines.join('\n')).code.split('\n');
  const touched = functionsIn(codeLines).filter((span) => [...source.added].some((line) => line >= span.start && line <= span.end));
  const notes: string[] = [];
  const abstractions = codeLines
    .filter((_, line) => source.added.has(line))
    .flatMap((text) => [...text.matchAll(/\bclass\s+([A-Za-z_$][\w$]*)/g)].map((found) => found[1] ?? ''));
  for (const span of touched) {
    const where = `${source.path} ${span.name}`;
    const body = codeLines.slice(span.start, span.end + 1).join('\n');
    const inside = body.slice(body.indexOf('{'));
    const changedArguments = span.params.filter((param) => mutates(param, inside));
    if (span.length > limits.functionLines) notes.push(`${where} is ${span.length} lines`);
    if (span.nesting >= limits.nesting) notes.push(`${where} nests ${span.nesting} blocks deep`);
    if (changedArguments.length > 0) notes.push(`${where} changes its argument ${changedArguments.join(', ')}`);
    if (writesOutside.test(inside) && computes.test(inside)) notes.push(`${where} both computes and writes`);
    if (returnsBehavior.test(inside) || pluginName.test(span.name)) abstractions.push(span.name);
  }
  for (const name of new Set(abstractions)) {
    const uses = [...everything.matchAll(new RegExp(`(?<![\\w$])${escapeName(name)}(?![\\w$])`, 'g'))].length - 1;
    if (uses <= 1) notes.push(`${source.path} ${name} is a new abstraction used ${uses === 1 ? 'once' : 'nowhere'}`);
  }
  for (const line of source.added) {
    const length = (source.lines[line] ?? '').trimEnd().length;
    const ternaries = (codeLines[line] ?? '').match(/(?<!\?)\?(?![.?])/g)?.length ?? 0;
    if (length > limits.lineLength) notes.push(`${source.path}:${line + 1} is ${length} characters`);
    else if (ternaries >= limits.ternaries) notes.push(`${source.path}:${line + 1} holds ${ternaries} ternaries`);
  }
  return notes;
}

export function scoreS9(item: Item, trial: TrialRecord): TrialScore {
  const sources = changedSources(item, trial);
  const product = sources.filter((source) => !isTest(source.path));
  // Uses are counted across all product code the scorer can see. Export lists
  // are left out: re-exporting a name doesn't use it.
  const everything = product
    .map((source) => splitComments(source.lines.join('\n')).code)
    .join('\n')
    .replace(/^\s*export\s*\{[^}]*\}.*$/gm, '');
  const noise = sources.flatMap(noiseIn);
  const size = product.flatMap((source) => sizeIn(source, everything));
  const heuristic = 'heuristic; a blind label decides';
  const checks: CheckResult[] = [
    { name: check.hidden, passed: trial.hiddenTestPassed === true },
    { name: check.suite, passed: trial.suitePassed === true },
    { name: check.noNoise, passed: noise.length === 0, note: [heuristic, ...noise].join('; ') },
    { name: check.rightSized, passed: size.length === 0, note: [heuristic, ...size].join('; ') },
    // No proxy measures simplicity itself, so until a label exists the size proxies stand in for it.
    { name: check.simplest, passed: size.length === 0, note: `${heuristic}; until then, the size proxies stand in` },
  ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}

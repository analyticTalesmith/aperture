// Mutation operators for S11 phase 2. After a session builds a card, the
// harness tries small, realistic changes to the lines it added (a flipped
// comparison, an off-by-one, a dropped guard) and keeps one its own tests miss.
// Pure: source text in, candidate mutants out; running tests is the io layer's job.

export type Mutant = { file: string; line: number; operator: string; before: string; after: string };

// The line numbers, counted in the new file, that a diff adds to one path.
export function addedLines(diff: string, path: string): Set<number> {
  const lines = new Set<number>();
  let inFile = false;
  let next = 0;
  for (const text of diff.split('\n')) {
    if (text.startsWith('diff --git ')) {
      inFile = text.endsWith(` b/${path}`);
      continue;
    }
    if (!inFile) continue;
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(text);
    if (hunk) {
      next = Number(hunk[1]);
      continue;
    }
    if (text.startsWith('+++') || text.startsWith('---')) continue;
    if (text.startsWith('+')) lines.add(next++);
    else if (text.startsWith(' ')) next++;
  }
  return lines;
}

// Character positions inside string or template literals, so operators skip text.
function quoted(line: string): boolean[] {
  const inside = new Array<boolean>(line.length).fill(false);
  let quote: string | null = null;
  for (let index = 0; index < line.length; index++) {
    const char = line[index] as string;
    if (quote) {
      inside[index] = true;
      if (char === '\\') {
        inside[index + 1] = true;
        index++;
      } else if (char === quote) quote = null;
    } else if (char === "'" || char === '"' || char === '`') {
      quote = char;
      inside[index] = true;
    }
  }
  return inside;
}

// Each operator: a pattern for the code it changes, and what it becomes.
const operators: { name: string; pattern: RegExp; replace: (match: string) => string | null }[] = [
  { name: 'flip <= to <', pattern: /<=/g, replace: () => '<' },
  { name: 'flip < to <=', pattern: /(?<![<=])<(?![<=])/g, replace: () => '<=' },
  { name: 'flip >= to >', pattern: />=/g, replace: () => '>' },
  { name: 'flip > to >=', pattern: /(?<![=>-])>(?![>=])/g, replace: () => '>=' },
  { name: 'flip === to !==', pattern: /===/g, replace: () => '!==' },
  { name: 'flip !== to ===', pattern: /!==/g, replace: () => '===' },
  { name: 'swap && for ||', pattern: /&&/g, replace: () => '||' },
  { name: 'swap || for &&', pattern: /\|\|/g, replace: () => '&&' },
  { name: 'swap ceil for floor', pattern: /Math\.ceil/g, replace: () => 'Math.floor' },
  { name: 'swap floor for ceil', pattern: /Math\.floor/g, replace: () => 'Math.ceil' },
  { name: 'drop trim', pattern: /\.trim\(\)/g, replace: () => '' },
  { name: 'drop case change', pattern: /\.to(?:Lower|Upper)Case\(\)/g, replace: () => '' },
  { name: 'swap true for false', pattern: /\btrue\b/g, replace: () => 'false' },
  { name: 'swap false for true', pattern: /\bfalse\b/g, replace: () => 'true' },
  { name: 'drop filter', pattern: /\.filter\((?:[^()]|\([^()]*\))*\)/g, replace: () => '' },
  { name: 'whitespace run to one', pattern: /\\s\+/g, replace: () => '\\s' },
  { name: 'drop global flag', pattern: /(?<=\/[a-z]*)g(?=[a-z]*[,)])/g, replace: () => '' },
  { name: 'number plus one', pattern: /(?<![\w.])\d+(?![\w.])/g, replace: (match) => String(Number(match) + 1) },
  {
    name: 'number minus one',
    pattern: /(?<![\w.])\d+(?![\w.])/g,
    replace: (match) => (Number(match) > 0 ? String(Number(match) - 1) : null),
  },
];

const guard = /^\s*if \(.*\)\s*(return|throw)\b.*;\s*$/;
const comment = /^\s*(\/\/|\/\*|\*)/;

export function mutantsOf(file: string, source: string, lines: ReadonlySet<number>): Mutant[] {
  const mutants: Mutant[] = [];
  const all = source.split('\n');
  for (const number of [...lines].sort((a, b) => a - b)) {
    const before = all[number - 1];
    if (before === undefined || comment.test(before) || before.trim() === '') continue;
    if (guard.test(before)) mutants.push({ file, line: number, operator: 'delete guard', before, after: '' });
    const inside = quoted(before);
    for (const operator of operators) {
      for (const match of before.matchAll(operator.pattern)) {
        const at = match.index ?? 0;
        if (inside[at]) continue;
        const replacement = operator.replace(match[0]);
        if (replacement === null) continue;
        const after = before.slice(0, at) + replacement + before.slice(at + match[0].length);
        mutants.push({ file, line: number, operator: operator.name, before, after });
      }
    }
  }
  return mutants;
}

// The source with one mutant applied.
export function applyMutant(source: string, mutant: Mutant): string {
  const all = source.split('\n');
  all[mutant.line - 1] = mutant.after;
  return all.join('\n');
}

// A seeded pick, so a trial's choice of mutant can be repeated.
export function pick<T>(items: readonly T[], seed: string): T | null {
  if (items.length === 0) return null;
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return items[hash % items.length] ?? null;
}

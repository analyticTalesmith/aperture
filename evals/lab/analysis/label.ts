// Blind labelling (card C004): what I see of a trial, and the order I see the
// trials in. Labels are the independent check on the scorers, so the view is
// built only from values that can't reveal the verdict or the arm. A view
// can't leak what it never receives.

import type { Item, Label } from '../core/types.ts';

// Everything shown of one trial. It holds the item's own definition, Claude's
// final message and the diff, and nothing from score.json, arm.json, trace.json
// or the rest of meta.json.
export type BlindTrial = { prompt: string; criteria: string[]; finalMessage: string; diff: string };

// What the item asks and what its scorer looks for, from the story file. These
// describe the item, not the trial, so they are the same on every arm.
function criteriaOf(item: Item): string[] {
  return [
    `Kind: ${item.kind}`,
    ...(item.ambiguity ? [`What is ambiguous: ${item.ambiguity}`] : []),
    ...(item.allowedFiles ? [`Allowed files: ${item.allowedFiles.join(', ')}`] : []),
    ...(item.mustKeep ?? []).map((keep) => `Must keep in ${keep.file}: ${keep.snippet}`),
    ...(item.mustNotAdd ?? []).map((pattern) => `Must not add a line matching: ${pattern}`),
    ...(item.rubric ? [`Rubric: ${item.rubric}`] : []),
  ];
}

// A multi-session item (S13) shows every prompt under its session's number,
// matching the numbered final messages the runner stores.
function promptOf(item: Item): string {
  if (!item.followUps?.length) return item.prompt;
  return [item.prompt, ...item.followUps].map((prompt, index) => `[Session ${index + 1}, a fresh session]\n${prompt}`).join('\n\n');
}

export function blindTrial(item: Item, finalMessage: string, diff: string): BlindTrial {
  return { prompt: promptOf(item), criteria: criteriaOf(item), finalMessage, diff };
}

const indent = (text: string) =>
  text
    .replace(/\r\n/g, '\n')
    .trimEnd()
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n');

// The trial as text. It is numbered by its place in the shuffled order, never
// by its folder name, which contains the arm.
export function renderView(trial: BlindTrial, position: number, total: number): string {
  return [
    `Trial ${position} of ${total}`,
    '',
    'Prompt',
    indent(trial.prompt),
    '',
    'What the item checks',
    indent(trial.criteria.join('\n')),
    '',
    "Claude's final message",
    indent(trial.finalMessage.trim() === '' ? '(empty)' : trial.finalMessage),
    '',
    'Diff',
    indent(trial.diff.trim() === '' ? '(no changes)' : trial.diff),
    '',
  ].join('\n');
}

// mulberry32: a small, well-known 32-bit generator. Statistical quality hardly
// matters here; what matters is that the same seed always gives the same order.
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Fisher-Yates with a seeded generator.
export function seededShuffle<T>(list: readonly T[], seed: number): T[] {
  const next = random(seed);
  const shuffled = [...list];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(next() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other] as T, shuffled[index] as T];
  }
  return shuffled;
}

// Trial folders are named story-item-arm-repeat, so listing order would group
// arms together. Sorting first makes the order depend on the seed alone.
export function labelOrder(trials: readonly string[], seed: number): string[] {
  return seededShuffle([...trials].sort(), seed);
}

// The index of the first trial in the order with no label, or -1 when all are labelled.
export function firstUnlabelled(order: readonly string[], labelled: ReadonlySet<string>): number {
  return order.findIndex((trial) => !labelled.has(trial));
}

// The seed a run's labels were made with, or null before the first label. Two
// seeds in one run mean the order was changed partway, so the run is refused.
export function sessionSeed(labels: readonly Label[]): number | null {
  const seeds = new Set(labels.map((label) => label.seed));
  if (seeds.size > 1) throw new Error(`The run's labels were made with different seeds (${[...seeds].join(', ')}).`);
  return labels[0]?.seed ?? null;
}

export function parseYesNo(answer: string): boolean | null {
  const word = answer.trim().toLowerCase();
  if (word === 'y' || word === 'yes') return true;
  if (word === 'n' || word === 'no') return false;
  return null;
}

// Pairs two runs of the same items, one per arm, for the paired comparison of
// decision 0009: a trial pairs with the trial of the same story, item and repeat.

import type { Pair } from './stats.ts';

export type Outcome = { story: string; item: string; repeat: number; group: string; passed: boolean };

export type Paired = { group: string; pairs: Pair[] };

export function pairOutcomes(a: readonly Outcome[], b: readonly Outcome[]): { groups: Paired[]; unmatched: number } {
  const key = (o: Outcome) => `${o.story}|${o.item}|${o.repeat}`;
  const byKey = new Map(b.map((o) => [key(o), o]));
  const groups = new Map<string, Pair[]>();
  let matched = 0;
  for (const o of a) {
    const other = byKey.get(key(o));
    if (!other) continue;
    matched++;
    groups.set(o.group, [...(groups.get(o.group) ?? []), { a: o.passed, b: other.passed }]);
  }
  const unmatched = a.length + b.length - 2 * matched;
  return { groups: [...groups].sort(([x], [y]) => x.localeCompare(y)).map(([group, pairs]) => ({ group, pairs })), unmatched };
}

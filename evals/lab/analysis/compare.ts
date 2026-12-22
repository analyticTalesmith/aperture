// Pairs two runs of the same items, one per arm, for the comparison of decision
// 0014: a trial pairs with the trial of the same story, item and repeat, and
// the pairs stay together under their item, the unit of evidence.

import type { ItemPairs, Pair } from './stats.ts';

export type Outcome = { story: string; item: string; repeat: number; group: string; passed: boolean };

export type Paired = { group: string; items: ItemPairs[] };

export function pairOutcomes(a: readonly Outcome[], b: readonly Outcome[]): { groups: Paired[]; unmatched: number } {
  const key = (o: Outcome) => `${o.story}|${o.item}|${o.repeat}`;
  const byKey = new Map(b.map((o) => [key(o), o]));
  const groups = new Map<string, Map<string, Pair[]>>();
  let matched = 0;
  for (const o of a) {
    const other = byKey.get(key(o));
    if (!other) continue;
    matched++;
    const items = groups.get(o.group) ?? new Map<string, Pair[]>();
    const item = `${o.story}/${o.item}`;
    items.set(item, [...(items.get(item) ?? []), { a: o.passed, b: other.passed }]);
    groups.set(o.group, items);
  }
  const unmatched = a.length + b.length - 2 * matched;
  const byName = <T>([x]: [string, T], [y]: [string, T]) => x.localeCompare(y);
  return {
    groups: [...groups].sort(byName).map(([group, items]) => ({
      group,
      items: [...items].sort(byName).map(([item, pairs]) => ({ item, pairs })),
    })),
    unmatched,
  };
}

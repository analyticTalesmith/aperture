// Why this test exists: every published result rests on these numbers, and a
// formula slip would be invisible in a results page. Each function is checked
// against values computed by hand or from published tables.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  choose,
  clusteredInterval,
  cohenKappa,
  compareItems,
  exactBinomialP,
  flakinessRate,
  passHatK,
  ruleOfThree,
  wilson,
} from './stats.ts';

const near = (actual: number, expected: number, tolerance = 1e-3) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} is not within ${tolerance} of ${expected}`);

test('Wilson interval matches the textbook example of 8 successes in 10', () => {
  const interval = wilson(8, 10);
  near(interval.low, 0.4902);
  near(interval.high, 0.9433);
});

test('Wilson interval at 0 of 20 has a zero lower bound and a sensible upper bound', () => {
  const interval = wilson(0, 20);
  assert.equal(interval.low, 0);
  near(interval.high, 0.1611);
});

test('rule of three gives 3/n', () => {
  near(ruleOfThree(30), 0.1);
  assert.equal(ruleOfThree(0), 1);
});

test('choose counts combinations', () => {
  assert.equal(choose(5, 2), 10);
  assert.equal(choose(3, 3), 1);
  assert.equal(choose(2, 3), 0);
});

test('pass^k averages C(c,k)/C(n,k) over items', () => {
  const items = [
    { item: 'a', passes: 3, runs: 3 },
    { item: 'b', passes: 2, runs: 3 },
    { item: 'c', passes: 0, runs: 3 },
  ];
  near(passHatK(items, 1) ?? -1, (1 + 2 / 3 + 0) / 3);
  near(passHatK(items, 2) ?? -1, (1 + 1 / 3 + 0) / 3);
  near(passHatK(items, 3) ?? -1, 1 / 3);
  assert.equal(passHatK(items, 4), null);
});

test('flakiness counts items with mixed results', () => {
  near(
    flakinessRate([
      { item: 'a', passes: 3, runs: 3 },
      { item: 'b', passes: 1, runs: 3 },
    ]),
    0.5,
  );
});

test('clustered interval is wider than the plain one when items differ', () => {
  const items = [
    { item: 'a', passes: 3, runs: 3 },
    { item: 'b', passes: 3, runs: 3 },
    { item: 'c', passes: 0, runs: 3 },
    { item: 'd', passes: 0, runs: 3 },
  ];
  const clustered = clusteredInterval(items);
  const plain = wilson(6, 12);
  assert.ok(clustered.designEffect > 1);
  assert.ok(clustered.high - clustered.low > plain.high - plain.low);
});

test('clustered interval equals the plain one when every item agrees with the mean', () => {
  const items = [
    { item: 'a', passes: 2, runs: 4 },
    { item: 'b', passes: 2, runs: 4 },
  ];
  const clustered = clusteredInterval(items);
  assert.equal(clustered.designEffect, 1);
  near(clustered.low, wilson(4, 8).low);
});

test('exact binomial p-value matches the table for 0 of 6 discordant pairs', () => {
  near(exactBinomialP(0, 6), 2 / 64);
  assert.equal(exactBinomialP(0, 0), 1);
  assert.equal(exactBinomialP(3, 3), 1);
});

// Pairs from counts: both pass, only A passes, only B passes, both fail.
const pairsOf = (both: number, aOnly: number, bOnly: number, neither = 0) => [
  ...Array.from({ length: both }, () => ({ a: true, b: true })),
  ...Array.from({ length: aOnly }, () => ({ a: true, b: false })),
  ...Array.from({ length: bOnly }, () => ({ a: false, b: true })),
  ...Array.from({ length: neither }, () => ({ a: false, b: false })),
];

// Items that each ran once: the pairwise case, where an item is one pair.
const singles = (both: number, aOnly: number, bOnly: number, neither = 0) =>
  pairsOf(both, aOnly, bOnly, neither).map((pair, index) => ({ item: `i${index}`, pairs: [pair] }));

// Items that each ran the same repeats.
const repeated = (count: number, pairs: { a: boolean; b: boolean }[]) =>
  Array.from({ length: count }, (_, index) => ({ item: `i${index}`, pairs }));

test('comparison returns all three verdicts', () => {
  assert.equal(compareItems(singles(100, 0, 0, 100)).verdict, 'equivalent');
  assert.equal(compareItems(singles(0, 0, 20)).verdict, 'different');
  assert.equal(compareItems(singles(1, 0, 1, 1)).verdict, 'inconclusive');
});

test('agreement on a few items is not evidence of equivalence (C014)', () => {
  assert.equal(compareItems(singles(1, 0, 0)).verdict, 'inconclusive');
  assert.equal(compareItems(singles(12, 0, 0)).verdict, 'inconclusive');
  assert.equal(compareItems(singles(24, 2, 1)).verdict, 'inconclusive');
  assert.equal(compareItems(singles(1, 0, 0, 1)).verdict, 'inconclusive');
});

test('enough agreeing items do show equivalence within the margin (C014)', () => {
  assert.equal(compareItems(singles(100, 0, 0)).verdict, 'equivalent');
  assert.equal(compareItems(singles(60, 1, 1, 60)).verdict, 'equivalent');
});

test('with no item differing, the interval reaches z^2 / (n + z^2) (C014)', () => {
  // 21 agreeing items at z = 1.645: 2.706 / 23.706, about 0.114, inside a 0.15 margin.
  assert.equal(compareItems(singles(18, 0, 0, 3)).verdict, 'equivalent');
  assert.equal(compareItems(singles(18, 0, 0, 3), 0.11).verdict, 'inconclusive');
});

test('a stricter alpha widens the equivalence interval (C014)', () => {
  const items = singles(40, 0, 0);
  assert.equal(compareItems(items, 0.15, 0.05).verdict, 'equivalent');
  assert.equal(compareItems(items, 0.15, 0.001).verdict, 'inconclusive');
});

test('repeats of one item count as one item of evidence (C015)', () => {
  // Six discordant pairs from two items: pairwise, p = 2/64 would say "different".
  const two = compareItems(repeated(2, pairsOf(0, 0, 3)));
  assert.equal(two.items, 2);
  assert.equal(two.pairs, 6);
  assert.equal(two.verdict, 'inconclusive');
  // Six items all leaning to B: the sign test gives p = 2/64.
  const six = compareItems(repeated(6, pairsOf(0, 0, 3)));
  near(six.pValue, 2 / 64);
  assert.equal(six.verdict, 'different');
});

test('nine items that never differ, however many repeats, are inconclusive (C015)', () => {
  assert.equal(compareItems(repeated(9, pairsOf(3, 0, 0))).verdict, 'inconclusive');
  assert.equal(compareItems(repeated(9, pairsOf(30, 0, 0))).verdict, 'inconclusive');
  assert.equal(compareItems(repeated(20, pairsOf(3, 0, 0))).verdict, 'equivalent');
});

test('mixed repeats count as fractions of an item (C015)', () => {
  // Item x: A passes 1 of 3, B passes 3 of 3 (+2/3). Item y: A 2 of 2, B 1 of 2 (-1/2).
  const result = compareItems([
    { item: 'x', pairs: pairsOf(1, 0, 2) },
    { item: 'y', pairs: pairsOf(1, 1, 0) },
  ]);
  near(result.difference, (2 / 3 - 1 / 2) / 2);
  assert.equal(result.aBetter, 1);
  assert.equal(result.bBetter, 1);
});

// Builds yes/no pairs from the four cells of a 2x2 table: both yes, a only, b only, both no.
const table = (yy: number, yn: number, ny: number, nn: number) => [
  ...Array.from({ length: yy }, () => ({ a: true, b: true })),
  ...Array.from({ length: yn }, () => ({ a: true, b: false })),
  ...Array.from({ length: ny }, () => ({ a: false, b: true })),
  ...Array.from({ length: nn }, () => ({ a: false, b: false })),
];

test("Cohen's kappa matches the hand-computed 2x2 example: observed 0.7, chance 0.5, kappa 0.4", () => {
  near(cohenKappa(table(20, 5, 10, 15)) as number, 0.4);
});

test("Cohen's kappa is 1 at perfect agreement and 0 at chance agreement", () => {
  near(cohenKappa(table(6, 0, 0, 4)) as number, 1);
  near(cohenKappa(table(1, 1, 1, 1)) as number, 0);
});

test("Cohen's kappa goes negative when the raters disagree more than chance would", () => {
  near(cohenKappa(table(0, 5, 5, 0)) as number, -1);
});

test("Cohen's kappa is undefined when both raters only ever gave one answer, or there are no cases", () => {
  assert.equal(cohenKappa(table(9, 0, 0, 0)), null);
  assert.equal(cohenKappa([]), null);
});

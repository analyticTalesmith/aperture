// Why this test exists: every published result rests on these numbers, and a
// formula slip would be invisible in a results page. Each function is checked
// against values computed by hand or from published tables.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  choose,
  clusteredInterval,
  cohenKappa,
  comparePaired,
  exactBinomialP,
  flakinessRate,
  mcnemarP,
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

test('McNemar p-value matches the chi-square table', () => {
  // (|10 - 30| - 1)^2 / 40 = 9.025, p about 0.00266
  near(mcnemarP(10, 30), 0.00266, 1e-4);
});

test('paired comparison returns all three verdicts', () => {
  const same = Array.from({ length: 200 }, (_, index) => ({ a: index % 2 === 0, b: index % 2 === 0 }));
  assert.equal(comparePaired(same).verdict, 'equivalent');
  const better = Array.from({ length: 20 }, () => ({ a: false, b: true }));
  assert.equal(comparePaired(better).verdict, 'different');
  const small = [
    { a: false, b: true },
    { a: true, b: true },
    { a: false, b: false },
  ];
  assert.equal(comparePaired(small).verdict, 'inconclusive');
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

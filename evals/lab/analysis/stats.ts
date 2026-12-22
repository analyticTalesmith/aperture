// Statistics for small eval runs, as fixed in decisions 0009 and 0014 before any run.
// Pure functions only, so each one is checked against hand-computed values.

const Z95 = 1.959963984540054;

export type Interval = { low: number; high: number };

// Wilson score interval for a binomial proportion. It stays inside [0, 1] and
// behaves well near 0% and 100%, where the normal approximation breaks.
export function wilson(successes: number, trials: number, z = Z95): Interval {
  if (trials === 0) return { low: 0, high: 1 };
  const p = successes / trials;
  const z2 = z * z;
  const centre = p + z2 / (2 * trials);
  const margin = z * Math.sqrt((p * (1 - p)) / trials + z2 / (4 * trials * trials));
  const denominator = 1 + z2 / trials;
  return { low: Math.max(0, (centre - margin) / denominator), high: Math.min(1, (centre + margin) / denominator) };
}

// With zero failures in n trials, the 95% upper bound on the failure rate is about 3/n.
export function ruleOfThree(trials: number): number {
  return trials === 0 ? 1 : Math.min(1, 3 / trials);
}

/**
 * The binomial coefficient C(n, k), rounded to an integer.
 * Exact while the result stays below 2^53; it loses precision past roughly n = 57,
 * which the lab's run sizes never reach.
 */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return Math.round(result);
}

export type ItemTally = { item: string; passes: number; runs: number };

// The chance that k runs of an item all pass, estimated without bias from c
// passes in n runs as C(c,k)/C(n,k), then averaged over items.
export function passHatK(items: readonly ItemTally[], k: number): number | null {
  const usable = items.filter((item) => item.runs >= k);
  if (usable.length === 0) return null;
  const total = usable.reduce((sum, item) => sum + choose(item.passes, k) / choose(item.runs, k), 0);
  return total / usable.length;
}

// Share of items whose runs disagreed: some passed, some failed.
export function flakinessRate(items: readonly ItemTally[]): number {
  if (items.length === 0) return 0;
  return items.filter((item) => item.passes > 0 && item.passes < item.runs).length / items.length;
}

// Wilson interval widened for related repeats within an item. The design
// effect is 1 + (m - 1) * icc, with the intra-item correlation estimated
// from the spread of per-item rates (one-way analysis of variance).
export function clusteredInterval(items: readonly ItemTally[]): Interval & { designEffect: number } {
  const passes = items.reduce((sum, item) => sum + item.passes, 0);
  const runs = items.reduce((sum, item) => sum + item.runs, 0);
  const effect = designEffect(items);
  const effective = runs / effect;
  const interval = wilson((passes / Math.max(runs, 1)) * effective, effective);
  return { ...interval, designEffect: effect };
}

// Assumes items have about the same number of runs, which the lab's runs do;
// with very unequal runs, the adjusted group size m0 would be more exact than the mean.
function designEffect(items: readonly ItemTally[]): number {
  const groups = items.filter((item) => item.runs > 0);
  if (groups.length < 2) return 1;
  const runs = groups.reduce((sum, item) => sum + item.runs, 0);
  const mean = groups.reduce((sum, item) => sum + item.passes, 0) / runs;
  const m = runs / groups.length;
  const between = groups.reduce((sum, item) => sum + item.runs * (item.passes / item.runs - mean) ** 2, 0) / (groups.length - 1);
  const within = groups.reduce((sum, item) => sum + item.passes * (1 - item.passes / item.runs), 0) / Math.max(runs - groups.length, 1);
  const icc = between + (m - 1) * within === 0 ? 0 : (between - within) / (between + (m - 1) * within);
  return Math.max(1, 1 + (m - 1) * Math.max(0, icc));
}

// Two-sided exact binomial test of b successes in b + c trials at p = 0.5: the
// sign test when b and c count items leaning each way. Needs b + c below about
// 1,000, where 2^n still fits a double; a story has far fewer items.
export function exactBinomialP(b: number, c: number): number {
  const n = b + c;
  if (n === 0) return 1;
  const k = Math.min(b, c);
  let tail = 0;
  for (let i = 0; i <= k; i++) tail += choose(n, i);
  return Math.min(1, (2 * tail) / 2 ** n);
}

function erfc(x: number): number {
  // Abramowitz and Stegun 7.1.26, accurate to about 1e-7: ample for p-values and
  // quantiles near the usual cutoffs, not for extreme tails. Valid for x >= 0.
  const t = 1 / (1 + 0.3275911 * x);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return poly * Math.exp(-x * x);
}

export type Pair = { a: boolean; b: boolean };
type Verdict = 'different' | 'equivalent' | 'inconclusive';

export type ItemPairs = { item: string; pairs: readonly Pair[] };

export type Comparison = {
  items: number;
  pairs: number;
  /** Mean over items of B's pass rate minus A's. */
  difference: number;
  /** Items where A's pass rate is higher. */
  aBetter: number;
  /** Items where B's pass rate is higher. */
  bBetter: number;
  pValue: number;
  test: 'sign test';
  verdict: Verdict;
};

/**
 * Compares two arms with the item as the unit of evidence (decision 0014), so
 * repeats of one item count once. "Different" when a sign test on the items
 * whose rates differ gives a p-value below alpha. "Equivalent" when the
 * 1 - 2 * alpha interval of the mean per-item difference lies inside ±margin,
 * which is two one-sided tests at alpha each. Anything else is "inconclusive".
 * @param items each item's matched outcomes, one pair per repeat
 * @param margin the equivalence margin, as a proportion
 * @param alpha the significance level of each test
 * @returns the counts, the test used, its p-value and the verdict
 */
export function compareItems(items: readonly ItemPairs[], margin = 0.15, alpha = 0.05): Comparison {
  const usable = items.filter((entry) => entry.pairs.length > 0);
  const n = usable.length;
  // Each item's share of repeats where only A, or only B, passed.
  const shares = usable.map(({ pairs }) => ({
    aOnly: pairs.filter((pair) => pair.a && !pair.b).length / pairs.length,
    bOnly: pairs.filter((pair) => !pair.a && pair.b).length / pairs.length,
  }));
  const aOnly = shares.reduce((sum, share) => sum + share.aOnly, 0);
  const bOnly = shares.reduce((sum, share) => sum + share.bOnly, 0);
  const aBetter = shares.filter((share) => share.aOnly > share.bOnly).length;
  const bBetter = shares.filter((share) => share.bOnly > share.aOnly).length;
  const pValue = exactBinomialP(aBetter, bBetter);
  let verdict: Verdict = 'inconclusive';
  if (pValue < alpha) verdict = 'different';
  else if (n > 0) {
    const interval = pairedDifferenceInterval(aOnly, bOnly, n, normalQuantile(1 - alpha));
    if (interval.low > -margin && interval.high < margin) verdict = 'equivalent';
  }
  const pairs = usable.reduce((sum, entry) => sum + entry.pairs.length, 0);
  return { items: n, pairs, difference: n === 0 ? 0 : (bOnly - aOnly) / n, aBetter, bBetter, pValue, test: 'sign test', verdict };
}

// Interval for the paired difference in pass rates, B minus A: Tango's score
// interval (1998), the set of differences a score test at z doesn't reject.
// Counted per item, so aOnly and bOnly may be fractions and n is the item count.
// Unlike the normal approximation, its width is set by the sample size even when
// no pair disagrees, so a handful of agreeing pairs can't show equivalence: with
// none disagreeing in n pairs, it reaches about z^2 / (n + z^2) either way.
function pairedDifferenceInterval(aOnly: number, bOnly: number, n: number, z: number): Interval {
  const estimate = (bOnly - aOnly) / n;
  // The score statistic for a true difference d; it falls as d rises.
  const score = (d: number) => {
    // The most likely rate of "only A passes" given the difference d.
    const linear = -(aOnly + bOnly) + (2 * n - bOnly + aOnly) * d;
    const constant = -aOnly * d * (1 - d);
    const rate = (-linear + Math.sqrt(Math.max(linear * linear - 8 * n * constant, 0))) / (4 * n);
    const variance = n * (2 * rate + d * (1 - d));
    return variance <= 0 ? Math.sign(bOnly - aOnly - n * d) * Number.POSITIVE_INFINITY : (bOnly - aOnly - n * d) / Math.sqrt(variance);
  };
  const solve = (from: number, to: number, target: number) => {
    let low = from;
    let high = to;
    for (let step = 0; step < 100; step++) {
      const middle = (low + high) / 2;
      if (score(middle) > target) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  };
  return { low: solve(-1, estimate, z), high: solve(estimate, 1, -z) };
}

// The standard normal quantile: the z with P(Z <= z) = p, found by bisection
// on the normal distribution function. Accurate to about 1e-6, the precision of erfc.
function normalQuantile(p: number): number {
  const below = (z: number) => (z >= 0 ? 1 - erfc(z / Math.SQRT2) / 2 : erfc(-z / Math.SQRT2) / 2);
  let low = -10;
  let high = 10;
  for (let step = 0; step < 100; step++) {
    const middle = (low + high) / 2;
    if (below(middle) < p) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

// Cohen's kappa for two raters' yes or no answers on the same cases: how far
// their agreement exceeds what chance alone would give, from 1 (perfect) through
// 0 (chance) to below 0 (worse than chance). Raw agreement flatters a check that
// is almost always yes; kappa doesn't. Null when chance agreement is 1, because
// both raters gave only one answer, so the data can't show the check tells pass
// from fail.
export function cohenKappa(pairs: readonly Pair[]): number | null {
  const n = pairs.length;
  if (n === 0) return null;
  const observed = pairs.filter((pair) => pair.a === pair.b).length / n;
  const aYes = pairs.filter((pair) => pair.a).length / n;
  const bYes = pairs.filter((pair) => pair.b).length / n;
  const chance = aYes * bYes + (1 - aYes) * (1 - bYes);
  return chance === 1 ? null : (observed - chance) / (1 - chance);
}

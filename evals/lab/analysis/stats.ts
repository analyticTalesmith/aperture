// Statistics for small eval runs, as fixed in decision 0009 before any run.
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

// Two-sided exact binomial test of b successes in b + c trials at p = 0.5.
// Used for paired arms when discordant pairs are few.
export function exactBinomialP(b: number, c: number): number {
  const n = b + c;
  if (n === 0) return 1;
  const k = Math.min(b, c);
  let tail = 0;
  for (let i = 0; i <= k; i++) tail += choose(n, i);
  return Math.min(1, (2 * tail) / 2 ** n);
}

// McNemar's test with continuity correction, for 25 or more discordant pairs.
export function mcnemarP(b: number, c: number): number {
  const n = b + c;
  if (n === 0) return 1;
  const statistic = (Math.abs(b - c) - 1) ** 2 / n;
  return chiSquare1Upper(statistic);
}

// Upper tail of the chi-square distribution with one degree of freedom.
function chiSquare1Upper(x: number): number {
  return erfc(Math.sqrt(x / 2));
}

function erfc(x: number): number {
  // Abramowitz and Stegun 7.1.26, accurate to about 1e-7.
  const t = 1 / (1 + 0.3275911 * x);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return poly * Math.exp(-x * x);
}

export type Pair = { a: boolean; b: boolean };
type Verdict = 'different' | 'equivalent' | 'inconclusive';

export type Comparison = {
  pairs: number;
  difference: number;
  aOnly: number;
  bOnly: number;
  pValue: number;
  test: 'exact binomial' | 'McNemar';
  verdict: Verdict;
};

// Paired comparison of two arms on the same items and repeats. "Equivalent"
// needs the 90% interval of the difference inside ±margin (two one-sided
// tests at 0.05 each); a non-significant difference otherwise is inconclusive.
export function comparePaired(pairs: readonly Pair[], margin = 0.15, alpha = 0.05): Comparison {
  const n = pairs.length;
  const aOnly = pairs.filter((pair) => pair.a && !pair.b).length;
  const bOnly = pairs.filter((pair) => !pair.a && pair.b).length;
  const discordant = aOnly + bOnly;
  const test = discordant >= 25 ? 'McNemar' : 'exact binomial';
  const pValue = test === 'McNemar' ? mcnemarP(aOnly, bOnly) : exactBinomialP(aOnly, bOnly);
  const difference = n === 0 ? 0 : (bOnly - aOnly) / n;
  let verdict: Verdict = 'inconclusive';
  if (pValue < alpha) verdict = 'different';
  else if (n > 0) {
    const interval = pairedDifferenceInterval(aOnly, bOnly, n, 1.6448536269514722);
    if (interval.low > -margin && interval.high < margin) verdict = 'equivalent';
  }
  return { pairs: n, difference, aOnly, bOnly, pValue, test, verdict };
}

// Normal-approximation interval for a paired difference in proportions.
function pairedDifferenceInterval(aOnly: number, bOnly: number, n: number, z: number): Interval {
  const difference = (bOnly - aOnly) / n;
  const variance = (aOnly + bOnly - (bOnly - aOnly) ** 2 / n) / (n * n);
  const margin = z * Math.sqrt(Math.max(variance, 0));
  return { low: difference - margin, high: difference + margin };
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

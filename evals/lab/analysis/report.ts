// Turns per-trial scores into the numbers a results page reports, using the
// rules in decision 0009: intervals on every rate, per-item tallies, pass^k
// and flakiness, so a flaky item is visible instead of averaged away.

import type { TrialScore } from '../core/types.ts';
import { clusteredInterval, flakinessRate, type Interval, type ItemTally, passHatK, wilson } from './stats.ts';

export type GroupSummary = {
  group: string;
  passes: number;
  runs: number;
  rate: number;
  interval: Interval;
  clustered: Interval & { designEffect: number };
  passAll3: number | null;
  flakiness: number;
  items: ItemTally[];
  needsLabel: number;
};

function tallyByItem(scores: readonly TrialScore[]): ItemTally[] {
  const tallies = new Map<string, ItemTally>();
  for (const score of scores) {
    const tally = tallies.get(score.item) ?? { item: score.item, passes: 0, runs: 0 };
    tally.runs++;
    if (score.passed) tally.passes++;
    tallies.set(score.item, tally);
  }
  return [...tallies.values()];
}

export function summarise(group: string, scores: readonly TrialScore[]): GroupSummary {
  const items = tallyByItem(scores);
  const passes = scores.filter((score) => score.passed).length;
  const runs = scores.length;
  return {
    group,
    passes,
    runs,
    rate: runs === 0 ? 0 : passes / runs,
    interval: wilson(passes, runs),
    clustered: clusteredInterval(items),
    passAll3: passHatK(items, 3),
    flakiness: flakinessRate(items),
    items,
    needsLabel: scores.filter((score) => score.needsLabel).length,
  };
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

export function formatSummary(summary: GroupSummary): string {
  const lines = [
    `${summary.group}: ${summary.passes}/${summary.runs} passed (${percent(summary.rate)}), ` +
      `95% CI ${percent(summary.interval.low)} to ${percent(summary.interval.high)}, ` +
      `clustered ${percent(summary.clustered.low)} to ${percent(summary.clustered.high)} (design effect ${summary.clustered.designEffect.toFixed(2)})`,
    `  pass^3 ${summary.passAll3 === null ? 'n/a' : percent(summary.passAll3)}, flaky items ${percent(summary.flakiness)}` +
      (summary.needsLabel > 0 ? `, ${summary.needsLabel} trials await a human label` : ''),
  ];
  for (const item of summary.items) lines.push(`  ${item.item}: ${item.passes}/${item.runs}`);
  return lines.join('\n');
}

// Turns per-trial scores into the numbers a results page reports, using the
// rules in decision 0014 (which kept 0009's): intervals on every rate, per-item tallies, pass^k
// and flakiness, so a flaky item is visible instead of averaged away.

import type { Label, TrialScore } from '../core/types.ts';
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
      (summary.needsLabel > 0 ? `, ${summary.needsLabel} trials rest on the heuristic until labelled` : ''),
  ];
  for (const item of summary.items) lines.push(`  ${item.item}: ${item.passes}/${item.runs}`);
  return lines.join('\n');
}

// The verdict a results page counts: the scorer's checks, with each judgment
// check replaced by its blind label where one exists. In M1 a heuristic stood
// in for judgment and agreed with the labels too rarely to be trusted, so the
// label is the verdict and the heuristic only a hint until a label exists.
export function withLabels(score: TrialScore, label: Label | null): TrialScore {
  if (!label) return score;
  const answers = new Map(label.checks.map((check) => [check.name, check.passed]));
  const checks = score.checks.map((check) => {
    const answer = answers.get(check.name);
    return answer === undefined ? check : { name: check.name, passed: answer, note: `from the ${label.labeller}'s blind label` };
  });
  return { ...score, checks, passed: checks.every((check) => check.passed), needsLabel: false };
}

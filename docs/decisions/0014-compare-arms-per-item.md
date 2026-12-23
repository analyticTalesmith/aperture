# 0014. Compare arms per item, so repeats aren't counted as independent evidence

Status: accepted
Date: 2026-12-22 · Revisit when: a story has 30 or more items, or items get unequal numbers of repeats · Confidence: medium
Door: one-way

## Decision

I compare two arms with the item as the unit of evidence. Each item's repeats are averaged into a pass rate per arm, and the verdict comes from those per-item rates: a sign test across items for "different", and an interval on the mean per-item difference for "equivalent". This supersedes [0009](0009-statistics-for-small-eval-runs.md), whose other rules carry over unchanged below. The cost is that with the 5 to 9 items a story has today, equivalence within ±15 points can't be shown, and only large differences can be.

## The problem

0009 said repeats of an item are related, but its comparison paired every item and repeat as if each were independent. Three repeats of one item that behave the same way then count as three pieces of evidence instead of one, which makes p-values too small and equivalence too easy. A fresh audit found this on 2026-12-22 (card C015, “Paired tests treat repeats of an item as related”), after card C014, “‘Equivalent’ needs evidence” fixed a related flaw in the equivalence interval.

## What mattered

1. Don't overstate the evidence: nine items tell me about nine items, however often each ran.
2. Stay valid with few items, since that is where the lab operates.
3. Keep the information in mixed repeats (2 of 3 passing is not the same as 3 of 3).
4. Simple enough to compute by hand and explain on a results page.

## Options I considered

- **Do nothing:** keep pairing every repeat. Rejected: it's the flaw.
- **Collapse each item to one pass or fail by majority vote.** Simple, but it throws away mixed results.
- **A cluster-adjusted paired test** (the Obuchowski or Durkalski adjustments to McNemar's test). Keeps every repeat and corrects for their correlation, but it estimates that correlation from the data, which is unstable below about 20 to 30 items, so its p-values are least reliable exactly where the lab runs.
- **Per-item rates, analysed at the item level.** Chosen. With equal repeats per item it loses almost nothing against a cluster adjustment, it's valid with few items, and each item contributes one number a reader can check.

### The rules

Carried over from 0009 unchanged:
- **Items, not only repeats.** A story is measured over several items, each run k = 3 times.
- **Intervals:** a Wilson 95% interval on every rate; with zero failures in n trials, the rule of three bounds the failure rate at about 3/n.
- **Clustered errors:** the interval on a story's rate is widened by the design effect from the spread between items.
- **pass^k and flakiness:** computed per item and averaged, as in 0009.
- **Minimum detectable effect** stated on every results page.
- **"The lower rung wins"** ([0001](0001-user-stories-and-the-intervention-ladder.md)) only on "equivalent"; on "inconclusive" the lower rung stays by default and the result is reported as inconclusive.
- **Versions:** results from different models or Claude Code versions are never pooled.

Changed:
- **Comparing two arms:** paired on the same items. Each item's matched repeats give a pass rate per arm and a difference, B minus A.
  - **Different:** an exact two-sided sign test on the items whose rates differ, at 0.05. Items with equal rates carry no direction and are left out of this test.
  - **Equivalent:** two one-sided tests at 0.05 each, shown when the 90% interval of the mean per-item difference lies inside ±15 points. The interval is Tango's score interval for a paired difference, applied to the item-level counts: each item counts once, with its share of "only A passed" and "only B passed" repeats. It keeps a width set by the number of items even when no item differs.
  - **Otherwise inconclusive**, not a tie.

## Consequences

- Good: a verdict now says how many items supported it, which is the evidence the run really has.
- Good: mixed repeats still count, as fractions, instead of being voted away.
- Bad: with 9 items that never differ, the interval still reaches about ±23 points, so equivalence can't be shown until stories have about 16 or more items. More items is the fix, not more repeats.
- Bad: the sign test needs at least 6 items all leaning the same way to reach 0.05, so only large, consistent differences show as "different".
- Exit cost: re-running the comparison on stored trials is cheap; results pages that quoted the old verdicts carry dated corrections.

## How I check it

- The stats tests pin the per-item verdicts: three repeats of one item count as one item, mixed repeats count as fractions, and 9 items that never differ stay inconclusive.
- The compare tests pin that trials group by item before the comparison.

## Advice received

- 2026-12-22, a fresh code audit of the stats module: repeats were treated as independent pairs. This record is the response.

## Prediction and result

- Prediction: rechecked under this rule, the two comparisons that were still "equivalent" after card C014, “‘Equivalent’ needs evidence” (S1 unclear and S2 in the combined test-first run) become inconclusive.
- Result (2026-12-22): confirmed. Both became inconclusive, as did S1 clear, S8 and the S1 spike's clear row; no item changed in any of them. See the corrections on [combined test-first, rung 1](../results/combined-tdd-rung1.md) and [the S1 spike](../results/spike-s1-rung1.md).
- Change, 2026-12-22: the minimum detectable effect is stated only on the [M1 results page](../results/m1.md). The later kit checks (E5 to E7) instead set a fixed bar per story before each run, which says plainly what a run can and can't show; the report command doesn't print the effect.

## Links

[0009](0009-statistics-for-small-eval-runs.md) (superseded), [0001](0001-user-stories-and-the-intervention-ladder.md), card C014, “‘Equivalent’ needs evidence”, card C015, “Paired tests treat repeats of an item as related”, the stats module (`evals/lab/analysis/stats.ts`). Sign test: J. Arbuthnot, 1710, as formalised by W. J. Dixon and A. M. Mood, 1946. Tango's interval: T. Tango, 1998. Cluster-level analysis with few clusters: R. J. Hayes and L. H. Moulton, *Cluster Randomised Trials*, 2009.

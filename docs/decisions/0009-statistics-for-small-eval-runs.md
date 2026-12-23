# 0009. Fix the statistics before any eval runs

Status: superseded by 0014

> Superseded by [0014](0014-compare-arms-per-item.md), which compares arms per item. The body below is kept unchanged for history.
Date: 2026-12-08 · Revisit when: M1 closes, with its flakiness and per-item results · Confidence: medium
Door: one-way

## Decision

I fix how results are computed and judged before the first trial runs. Every rate gets a Wilson interval. Each story is measured over several items, each run three times, and repeats of one item are treated as related, not independent. Two arms are compared on the same items, and the verdict is one of three: different, equivalent, or inconclusive. Fixing the rules first stops me from picking whichever analysis makes a result look good. The cost is that, at this budget, most comparisons will honestly end inconclusive.

## The problem

Claude's output varies from run to run, and my budget allows tens of sessions per story, not hundreds. With so few trials, a five-point difference between two arms is mostly noise. If I choose the analysis after seeing the data, I can make noise look like a finding. The door is one-way because once results are published under one method, changing it makes old and new results incomparable.

## What mattered

1. Report uncertainty with every number.
2. Don't overstate small samples: a non-significant difference is not "no difference".
3. Measure the story, not one wording of it.
4. Simple enough to compute and explain in a results page.

## Options I considered

- **Do nothing:** report pass rates and means. Rejected: with 27 trials a mean hides an interval about 35 points wide.
- **Ten repeats of one prompt per story.** Rejected: it measures that prompt, not the story. Prompts differ in difficulty, and one wording can't show it.
- **Items with repeats, paired tests, and pre-set margins.** Chosen. Each part is described below.

### The rules

- **Items, not only repeats.** A story is measured over several items (paraphrased requests or fixture layouts), each run k = 3 times.
- **Intervals:** a Wilson 95% interval on every rate, because it stays sensible near 0% and 100%, where the textbook normal interval breaks. With zero failures in n trials, the rule of three gives an upper bound on the failure rate of about 3/n.
- **Clustered errors:** repeats of one item are related, so the interval on a story's rate is widened by the design effect from the spread between items.
- **pass^k:** the chance that all k runs of an item pass, computed per item as C(c,k)/C(n,k) and averaged over items. It answers "can I rely on it every time?", which a pass rate doesn't. I also report the flakiness rate (items with mixed results) and the spread of per-item rates.
- **Comparing two arms:** paired on the same items and repeats. McNemar's test when there are 25 or more discordant pairs; otherwise an exact binomial test on the discordant pairs. Significance level 0.05, two-sided.
- **Minimum detectable effect:** about 30 percentage points at this budget. I state it on every results page, so a reader knows what the run could and couldn't see.
- **Equivalence:** two arms are "equivalent" only if a two one-sided tests procedure (TOST) shows the difference lies within ±15 points. Otherwise a non-significant difference is "inconclusive", not a tie.
- **"The lower rung wins"** ([0001](0001-user-stories-and-the-intervention-ladder.md)) only on "equivalent". On "inconclusive", the lower rung stays by default, because it costs less, and the result is reported as inconclusive.
- **Versions:** every trial records the model and the Claude Code version. Results from different versions are never pooled.

## Consequences

- Good: a reader can trust that the method wasn't chosen to fit the result; git shows it predates the data.
- Good: "inconclusive" is a reportable result, so small runs still say something true.
- Bad: at about 27 trials per arm, equivalence within ±15 points will rarely be shown. Most comparisons will be inconclusive until M2 adds items.
- Bad: the design effect needs at least a few items with mixed results to estimate; with fewer, I fall back to the plain Wilson interval and say so.
- Exit cost: high for published results (they would need re-analysis), low for the code.

## How I check it

- The stats module's tests compare each function with hand-computed values, including a known Wilson interval, the rule of three, pass^k, and an exact binomial p-value.
- Every results page states the minimum detectable effect, the margin and the verdict, and the lab writes those fields from this record's values.

## Advice received

None yet.

## Prediction and result

- Prediction: in M1, at least one S1 item is flaky (mixed results across its three runs).
- Result, 2026-12-22: met. On S1's ambiguous items, "make slugify faster" passed 1 of 3, a mixed result, so at least one item was flaky ([M1](../results/m1.md)).

## Links

[0001](0001-user-stories-and-the-intervention-ladder.md), [eval-lab design](../design/eval-lab.md), the stats module (`evals/lab/analysis/stats.ts`). Wilson interval: E. B. Wilson, 1927. McNemar's test: Q. McNemar, 1947. TOST: D. J. Schuirmann, 1987.

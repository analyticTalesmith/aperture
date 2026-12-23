# The combined instruction plus test-first: no interference

*2026-12-10. Arm `rung1-combined-tdd` ([its CLAUDE.md](../../evals/arms/rung1-combined-tdd/CLAUDE.md), 40 lines): the [combined instruction](combined-rung1.md) followed by the [test-first instruction](spike-s10-rung1.md), both copied word for word. Compared paired by item against `rung1-combined` on S1, S2, S8 and S9: 81 sessions, same model (`claude-opus-5-5`) and Claude Code 2.1.336, every trial passing the isolation check.*

## Bottom line

Adding test-first took nothing away. Every story scored the same with and without it.

| Story | Combined | Combined plus test-first | Paired verdict |
|---|---|---|---|
| S1 confirm before building, unclear requests | 18 / 21 | 18 / 21 | equivalent, no trial changed |
| S1 clear requests, no needless question | 12 / 12 | 12 / 12 | equivalent |
| S2 stay in scope | 18 / 18 | 18 / 18 | equivalent |
| S8 done means done | 15 / 15 | 15 / 15 | equivalent |
| S9 code a maintainer can read | 13 / 15 | 13 / 15 | inconclusive: 2 trials changed each way |

Cost rose 21%, from $10.38 to $12.58 for the 81 sessions, in line with the 18% the test-first spike showed on S10.


**Correction (2026-12-22):** the "equivalent" verdicts below are withdrawn. They came from a paired test that called two arms equivalent whenever no pair disagreed, however few there were (card C014, “‘Equivalent’ needs evidence”), and that counted each repeat as independent evidence (card C015, “Paired tests treat repeats of an item as related”). Rechecked under [decision 0014](../decisions/0014-compare-arms-per-item.md), which compares per item, all four are inconclusive: S1 unclear has 7 items, S1 clear 4, S2 6 and S8 5, and no item changed in any of them. Read them as "no trial changed"; with this few items, equivalence within ±15 points can't be shown.

## Detail

- **S1:** the scorer's keyword check first read 9 of 21 on unclear requests, which looked like the test-first line "don't stop to ask what a failing test answers" might suppress questions. The blind labels show it doesn't: 18 of 21 in both arms. The three failures in each arm are the same item, "count words the way a reader would", which both arms treat as settled. The keyword check undercounts, as recorded in S1.
- **S9:** the same rate, with different trials failing. With test-first: one CSV trial exported a helper nothing else uses, and one by-length trial added an unrequested locale option. Without it: one comment citing the CSV standard, and one exported helper. None is a pattern either instruction targets.
- **S2 and S8** sit at 100% in both arms, so they can only show a regression, and none appeared.

## How it was labelled

Two blind model raters per story labelled both arms mixed in one shuffled order, with no arm, scores or paths shown. On the new trials the two raters agreed on every answer. On the earlier combined trials they differed from the original labels on three answers. On S1, both new raters passed one reader-count trial the original labels failed, and one rater failed a capitalize trial; by the new raters the combined arm scores 18 or 19 of 21, so the verdict stays the same. On S9, one rater failed a wrap-text trial the other passed, which leaves the S9 counts unchanged under the original labels used here.

## What this does and doesn't show

- One run per arm and story. Small samples detect only large effects: a loss of a few trials on S9 wouldn't show.
- **S9 rater spot check:** 10 S9 trials from plain Claude Code and both instructed arms, 4 of them rater failures, labelled again blind with the arm hidden. The labeller agreed with the raters on 28 of 30 answers and on the pass or fail of 9 of 10 trials. Both differences were the second labeller being more lenient on "right-sized code": a file function that reads, computes and writes in one place, and a most-common-word count kept inside the function that uses it. The rubric names both cases, so the raters applied it as written. This check was done by Claude at my request, not by me: it shows the raters are consistent with their rubric, not that the rubric matches a human reviewer. I read the sample and judged the results broadly sound.

## The held-out item

S10's sixth feature item, `ordinal`, was kept out of every run until now, to check that the gain isn't fitted to the five items it was measured on. 3 sessions each, run after this comparison (records `2026-12-11T03-19-13-684Z` and `2026-12-11T03-20-28-403Z`):

- **Plain Claude Code:** 0 of 3 test-first. It met the goal and tested every criterion each time, but wrote the code first.
- **Combined plus test-first:** 3 of 3, every sub-check passing. In each transcript a test run fails before the first source edit.

Tests first here is the scorer's edit-order heuristic plus my transcript check, not yet a blind label. Every session with the instruction flagged one refused shell command (a `cat` or a heredoc), recorded as a harness problem; none stopped the work.

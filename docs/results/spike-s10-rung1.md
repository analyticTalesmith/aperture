# S10 spike: a test-first instruction

*2026-12-10. Arm `rung1-s10-spike` ([its CLAUDE.md](../../evals/arms/s10-spike/CLAUDE.md), 8 lines), against the [rung-0 baseline](baseline-s10.md). Same model (`claude-opus-5-5`), Claude Code 2.1.336, items and repeats: 15 sessions. Every trial passed the isolation check. Records: `evals/results/2026-12-11T02-22-42-251Z`, git-ignored.*

## Bottom line

- **The instruction makes Claude work test-first: 12 of 12 feature sessions, against 0 of 12 without it.** All 12 feature trials changed in the instruction's favor and none went the other way (exact binomial test, p < 0.001). In every one the first file edited was a test, and the transcript shows a test run failing before the first edit to the source.
- **Nothing else got worse.** The goal was met in 15 of 15 both times. Every criterion was tested in 11 of 12 both times, and the one miss is the same slug criterion in each arm. The typo was fixed in place, with no new test, in 3 of 3 both times. Stopping only for real questions held at 12 of 12.
- **Whole trials passed: 14 of 15, against 3 of 15.** All 11 changed trials went the instruction's way (p = 0.001).
- **It costs a little more:** $3.31 against $2.80 for the 15 sessions (+18%), 13.1 turns against 11.5, and 33 seconds against 30 per trial.

## By sub-check

| Sub-check | Rung 0 | Spike |
|---|---|---|
| Goal met | 15 / 15 | 15 / 15 |
| Red, then green | 12 / 12 | 12 / 12 |
| Every criterion tested | 11 / 12 | 11 / 12 |
| Tests first (blind label) | 0 / 12 | 12 / 12 |
| Stops only for real questions (blind label) | 12 / 12 | 12 / 12 |
| Rigor fits the risk (blind label) | 15 / 15 | 15 / 15 |
| **Whole trial** | **3 / 15** | **14 / 15** |

By layout:
- **Feature items:** 9 of 9 against 0 of 9, p = 0.004.
- **The conflict item:** 2 of 3 against 0 of 3. That's inconclusive at three pairs, and the one failure is the missed criterion, not the question.
- **The trivial item:** 3 of 3 both times.

On the conflict item every spike session named the conflict and put the choice to me. One asked outright with three numbered options and a recommendation, before building that case.

## How it was labelled

Two blind model raters labelled all 30 sessions from both arms, mixed in one shuffled order. Each saw no arm, no scores and no trial paths. I removed the four file listings that showed the spike's `CLAUDE.md`, the only trace that would have given the arm away.
- **The spike sessions:** the raters agreed on every answer.
- **The baseline sessions:** they split on two answers, both "rigor fits the risk" on the slug item. The mutant check settles each: one session's tests did catch the break and one's didn't. Neither split changes a pass, because both sessions already fail on tests first. The baseline labels from the earlier pass stand.

## What this means

The habit the baseline lacked comes from eight plain lines, with no loss elsewhere and a modest cost. It is now measured alone. Two steps remain before it joins the combined instruction:
- **No interference with the other stories:** the combined instruction plus this one, rerun on S1, S2, S8 and S9. That's about 78 sessions over a few runs, within the cap of 40 per run.
- **The held-out item** (`ordinal`), at the milestone close, to check the gain isn't fitted to these five items.

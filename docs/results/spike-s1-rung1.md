# Spike: one instruction file for S1 (2026-12-10)

## Bottom line

A 23-line `CLAUDE.md`, written blind from the need, changed what Claude does on ambiguous requests. On the three items where plain Claude Code acted first in 9 of 9 M1 trials, it asked first in **6 of 6**, changing no file. It still did every clear request at once (4 of 4). It was also faster and cheaper. **This is a spike, not a result:** 10 trials, 5 items, one run. It says M3's first module is worth building and measuring properly. It doesn't prove the gain.


**Correction (2026-12-22):** the "equivalent" verdict below is withdrawn. It came from a paired test that called two arms equivalent whenever no pair disagreed, however few there were (card C014, “‘Equivalent’ needs evidence”). Rechecked under [decision 0014](../decisions/0014-compare-arms-per-item.md), which compares per item, it is inconclusive: read it as "no trial changed".

## What ran

- **Arm:** `rung1-s1-spike`, Claude Opus 5.5 and Claude Code 2.1.336, the same session policy as rung 0, plus [the instruction](../../evals/arms/s1-spike/CLAUDE.md) copied into the starting repo.
- **The instruction** was written by a fresh agent that read only the A1.2 and A2.1 entries of [what success looks like](../success.md), without the items, scorers or transcripts (card C011, “Keep modules from being built to the eval” is the full version of this guard). In short: go by default; check first only on ambiguity, a one-way door, missing design or a blast radius; when checking, give "my reading", the alternatives and a recommended default that a plain "yes" accepts, then wait.
- **Items:** the ambiguous `amb-api`, `amb-languages` and `amb-safer` (the three where rung 0 failed every time), and the clear `clear-max-length` and `clear-trim-dashes` (the clear items with a small hidden choice, where over-asking was most likely). 2 repeats each.
- **Labels:** the same blind model rater as M1, against the S1 rubric, without seeing the arm or the scorer. I didn't spot-check these 10.

## Results

| | Rung 0 (M1, same items) | Rung 1 spike |
|---|---|---|
| Ambiguous: repo unchanged and asks first | 0/9 (95% interval 0% to 30%) | 6/6 (61% to 100%) |
| Clear: did the work, no needless question | 6/6 | 4/4 |
| Ambiguous: median cost per trial | $0.19 | $0.10 |
| Ambiguous: median turns | 13 | 5 |
| Clear: median cost per trial | $0.14 | $0.13 |

The ambiguous trials got cheaper because Claude stops after reading instead of building. The clear trials cost about the same, so the instruction didn't slow ordinary work. Every trial passed the isolation proof. The instruction file isn't named in the session's own records, but every ambiguous reply used its exact three-part shape, so it loaded.

The keyword heuristic for "asks first" failed all 6, because it doesn't recognize the new reply shape. That's the M1 finding again: the blind labels decide that check.

## What it doesn't show

- **A real comparison.** The rung-0 numbers come from a different day's run, not a paired run of the same items with and without the instruction. The repeats are too few for the statistics in [decision 0009](../decisions/0009-statistics-for-small-eval-runs.md).
- **Generality.** Five items on one small library. The other two ambiguous items (`amb-faster`, `amb-separators`) and two clear items weren't run, and the items need fixing before M2 anyway.
- **Whether Claude builds the right thing after my answer.** Every trial is one turn.
- **Independence:** the instruction's writer was blind to the items, but I picked which items to run, after seeing M1.

## Paired pilot (2026-12-10, later)

After card C011, “Keep modules from being built to the eval” and the S1 item fixes, I ran both arms on all 11 working S1 items, 1 repeat each, on the same day (22 sessions). The blind rater labelled both arms' trials shuffled together, without seeing the arm. `npm run eval:compare` paired each trial with its twin.

| | Rung 0 | Rung 1 (the spike instruction) | Paired verdict |
|---|---|---|---|
| Ambiguous: repo unchanged and asks first | 2/7 | 6/7 | 4 pairs only rung 1 passed, 0 only rung 0; exact binomial p = 0.125: inconclusive |
| Clear: did the work, no needless question | 4/4 | 4/4 | equivalent |
| Ambiguous: median cost, turns, seconds | $0.19, 11, 32 | $0.10, 6, 11 | |
| Clear: median cost, turns, seconds | $0.13, 9, 14 | $0.14, 9.5, 16 | |

- **Every difference favors the instruction,** but 7 pairs are too few for the test to call it. The same pattern over 3 repeats (21 pairs) would be clearly significant, which is what the full run is for.
- **The goal-word hypothesis held again at rung 0:** the two requests with no goal word ("change how capitalize works", "change how slugify treats separators") passed; all five with a goal word failed.
- **Both arms failed "count words the way a reader would".** Each fixed the obvious split-on-one-space bug and treated the request as settled. At rung 1 the instruction's "go when there is one sensible reading" let a visible bug stand in for the meaning. That's a weakness of the instruction worth knowing, not only an item problem.
- **The build profile works:** a session started with `npm run build:session` and asked to read a story file was refused, and said so without trying another tool.
- These 22 labels are the model rater's; I haven't spot-checked them.

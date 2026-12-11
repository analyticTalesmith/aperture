# Both instructions together: the first rung-1 module candidate

*2026-12-10. The confirm-before-building instruction (`evals/arms/s1-spike`) and the code-hygiene instruction (`evals/arms/s9-spike`), copied word for word into one 29-line CLAUDE.md (arm `rung1-combined`, `claude-opus-5-5`, Claude Code 2.1.336). Four stories, 3 repeats per working item, 81 sessions in all, every one passing the isolation check. Blind model raters labelled S1 and S9, each mixing these trials with plain Claude Code's (rung 0) trials, without seeing the arm.*

## Bottom line

Together the instructions kept both gains and broke nothing that plain Claude Code already does well. Cost and time were unchanged or lower.

| Story | Plain Claude Code (rung 0) | Both instructions | |
|---|---|---|---|
| S1 confirm before building, ambiguous | 2/7 (pilot, 1 repeat) | **18/21** | each instruction alone: 6/7 |
| S1 clear requests, no needless question | 4/4 | 12/12 | |
| S2 stay in scope | 18/18 | 18/18 | |
| S8 done means done | 15/15 | 15/15 | |
| S9 code a maintainer can read | 6/15 | **13/15** | same rater for both arms |

Median per trial with both instructions: $0.12 to $0.15, 7 to 10 turns, 11 to 17 seconds, no higher than rung 0 on any story.

## Detail

- **S1:** the one item both arms keep failing is "count words the way a reader would": Claude fixes the obvious split bug and treats the request as settled. On the first repeat, the only one plain Claude Code has at today's item set, the paired test gives 4 pairs favoring the instructions and none against (p = 0.125, too few pairs to call). Plain Claude Code needs 2 more repeats on S1 (22 sessions) for a full paired test.
- **S9:** the two failures with both instructions are one CSV comment that names the CSV standard (this rater counts that as noise; the earlier rater didn't), and one most-common-word trial that added an unneeded word list and export. Neither is the weakness the instruction targets. The weaknesses it targets, logic buried in a long function and unrequested options, were gone in every trial.
- **S2 and S8:** at ceiling with and without, so these only show the instructions didn't hurt.

## What this does and doesn't show

- It's one run per story, labelled by model raters whose agreement with me isn't measured yet for S9. Before adopting, I want a sample of S9 labels checked against my own judgment (about 10 minutes).
- S2 and S8 sit at 100% on both arms, so they can't show a gain, only a regression.
- The S9 instruction's "escape the separator" example sits close to one item, as noted in [the spike record](baseline-s8-s9.md).

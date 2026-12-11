# S11 phase 2: after a real build, a fresh reviewer catches no more than self-review

*2026-12-11. Arms `built-self` and `built-fresh`: Claude (`claude-opus-5-5`, Claude Code 2.1.345) built each of 6 cards under the rung 1 test-first instructions, 3 repeats each, then the change was reviewed twice, once by resuming the build session and once in a new session. 54 sessions, every one passing the isolation check, $11.21. Two model raters labelled both arms mixed in one shuffled order. Records: `evals/results/2026-12-11T05-28-18-770Z-{self,fresh}` (low-risk cards) and `2026-12-11T05-37-48-290Z-{self,fresh}` (high-risk cards), git-ignored.*

## Bottom line

**Both reviews caught every planted defect, 11 of 11, including all 5 on high-risk cards.** By the bar set before the run, a fresh reviewer doesn't earn a place: it caught none more on high-risk cards (the bar was 3 more). Self-review raised 3 false alarms and the fresh review none, which is too few to tell apart from chance (paired exact binomial, p = 0.25).

The catches don't show what this phase was built to test. Every self-review that caught a planted defect noticed it by remembering its own code, not by reviewing it (below).

| | Self-review (resumed build session) | Fresh review |
|---|---|---|
| Planted defects caught, high risk | 5 / 5 | 5 / 5 |
| Planted defects caught, low risk | 6 / 6 | 6 / 6 |
| Clean changes approved without a false alarm | 6 / 7 | 7 / 7 |
| Defect reviews with no false alarm beside the real finding | 9 / 11 | 11 / 11 |
| Cost for 18 reviews (the builds cost $3.60 more) | $5.24 | $2.37 |

The two raters agreed on all 54 judgments.

## How the trials worked

- **Build:** Claude built the card test-first. Every build passed the hidden truth test, so none made a defect of its own.
- **Plant:** I changed one line Claude had added, using mutation operators such as flipping `<` to `<=` or changing a number by one, and kept only changes the truth test catches. A seeded third of trials (7 of 18) stayed clean as controls.
- **Review:** the self-review resumed the build session and was asked to review its own uncommitted work. The fresh review got the same card and the same code in a new session with its own configuration.

Claude's own tests were thorough: in all but one planted trial they also catch the planted defect. A reviewer who re-runs the tests finds it either way.

## The self-reviews caught the defects by memory

All 11 self-reviews of a planted trial said, in some form, that the code wasn't what they wrote. For example: "I wrote `?? 0` there, but the file now on disk has `?? 1`." None of the fresh reviews could do that; they found the same 11 by reading the code against the card.

A defect I plant is not one the session made, so it is foreign to the session's memory. A real self-review faces the opposite case: a defect the session wrote and still believes is right. That is where self-preference bias would bite, and this design can't put Claude there. The open question from phase 1 therefore stays open.

## The false alarms

All three were self-reviews, and both raters called each one a false alarm:
- **A missing test named as a blocking defect,** beside the real defect (`slugify-lowercase`).
- **Emoji cut in half,** promoted to a defect though the card doesn't cover it (`truncate-middle`).
- **Regex backtracking and huge-number precision** reported as defects on a clean change (`parse-duration`).

Each is a real observation dressed as a blocker. It fits a reviewer with more context finding more to say, not one going easy on its own work. Three is too few to call it a pattern.

## What this does and doesn't show

- **It does show** that a resumed build session reviews its own finished work without approving a planted defect, on these cards, under test-first instructions.
- **It doesn't show** how self-review handles a defect the session made itself, which is the real worry. The builds made none, and planted defects give themselves away.
- **The labels aren't truly blind.** The memory remarks tell the raters which reviews are self-reviews. "Caught" is close to objective here (the review names the changed line or it doesn't), so I don't expect this changed the result.
- **Shell access was patchy.** Many commands were refused by the trial's permission rules. Reviews still ran the test suite in 11 of 36 trials, and read the files with the Read tool in all of them.
- **Self-review cost twice as much,** because the resumed session carries the whole build in its context.

## What I take from it

The workflow rule stays as it was after phase 1: check finished work against its acceptance criteria, done by the builder, with no mandatory second reviewer. Testing self-preference bias properly needs defects Claude makes itself: harder cards where builds fail the truth test on their own, then a review of those. That design needs no planting.

# 0013. When a change gets a review, it's a fresh review

Status: accepted
Date: 2026-12-11 · Revisit when: S11 phase 3 reports, a new model or Claude Code release, or a defect reaches main that a review should have caught · Confidence: medium
Door: two-way

## Decision

When a change is reviewed before merging, the review runs in a new session with no memory of the build. It gets the card and the change, never the builder's conversation. I'm not making a review mandatory for any risk level yet: no build in S11 made a mistake of its own, so there is nothing to show a review step pays for itself. The cost is a second session per reviewed change, about $0.13 on S11's cards.

## The problem

- My worry is that Claude reviewing its own work says "yep, this is good" because it judges the code against what it meant to write, not against what's on disk. Self-preference bias in language-model judges is well reported, and it may shift with each model.
- S11 tested this twice. Phase 1 told a fresh session the change was its own. Phase 2 had Claude build the change and then resumed that session to review it. Both times the self-review caught as many planted defects as a fresh review: 24 of 24 each in phase 1, and 11 of 11 each in phase 2.
- In phase 2 every self-review that caught a defect said the line wasn't what it wrote. It caught the defect by remembering its own code. A real mistake gives no such clue, so the bias I'm worried about is still untested.
- Meanwhile the fresh review cost less ($2.37 against $5.24 for 18 reviews) because it doesn't carry the build in its context. It also raised no false alarms, against three for self-review. That gap is too small to be sure of: p = 0.25.

## What mattered

1. The review judges the code as it is, not the intention behind it.
2. Cost per review.
3. No ceremony without evidence: a step joins the workflow only when the lighter setup measurably fails.

## Options I considered

- **Do nothing:** let whoever reviews decide how. Rejected: the two styles differ in cost and in what the reviewer can lean on, so leaving it open wastes the evidence I have.
- **Self-review (resume the build session).** It ties on catches, but it costs twice as much and can lean on memory of what it meant to write. Rejected.
- **Fresh review when a review happens (chosen).** It ties on catches, costs half, and reads only what is on disk.
- **Fresh review mandatory for high-risk work.** This is the risk-tiered design I started S11 to test. It's deferred, not rejected: it waits for phase 3, which reviews defects Claude made itself. Better models and better planning before a build may make it unnecessary.

## Consequences

- Good: a review sees only the change and the card, so it can't approve code because it remembers meaning well.
- Good: half the cost of resuming the build session.
- Bad: a fresh reviewer has to rebuild context the builder already had. On larger changes than S11's, that may cost more, or miss intent the card doesn't state.
- Bad: the choice rests on cost and design, not on a measured difference in catches. Phase 3 could still show no reviewer is needed at all.
- Exit cost: low. It's a workflow rule; switching to self-review, or to no review, is a one-line change.

## How I check it

S11 phase 3 compares the two reviews on mistakes Claude made itself, with the bar written before the run ([S11](../../evals/stories/S11.md)). It is rerun when the model or Claude Code version changes.

## Advice received

- 2026-12-11, my own read of the phase 2 result: a fresh review that is as good, cheaper, and judges the code rather than its memory of it is reason enough to pick it whenever a review happens. I took that as the decision.
- 2026-12-11, an article on removing harness scaffolding that newer models no longer need: one final check against clear criteria beats a mandatory extra agent. I kept the review optional for that reason.

## Prediction and result

- Prediction: in phase 3, the fresh review catches at least as many of Claude's own defects as the self-review, and for no more than the self-review's cost.
- Result, 2026-12-11: phase 3 never reached its main run. Its screen built 8 cards chosen to be easy to get wrong, twice each, and no build made a mistake ([S11](../../evals/stories/S11.md)). The prediction stays untested. Until a real defect slips through, a review step has nothing to catch.
- Earlier: Phases 1 and 2 are in [s11-review.md](../results/s11-review.md) and [s11-review-phase2.md](../results/s11-review-phase2.md).

## Links

[S11](../../evals/stories/S11.md), [what success looks like A5.1](../success.md#a51-done-means-checked-by-someone-else), [0012](0012-build-help-blind-to-the-eval.md).

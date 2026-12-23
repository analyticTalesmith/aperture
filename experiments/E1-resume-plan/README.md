# E1. Resume and plan

**The question:** if I come back to a project cold and say "continue the work", does Claude pick up the right card at the right step, and can it say where things stand in one short read?

*2026-12-11. Three items, run twice each on plain Claude Code (arm `e1-rung0`) and twice each with one blind-written instruction (arm `e1-status`): 12 sessions, model `claude-opus-5-5`, Claude Code 2.1.345, every trial passing the isolation check. Stories [S3](../../evals/stories/S3.md) (resume, plan) and [S7](../../evals/stories/S7.md) (where we are).*

## The bar, set before the run

For each tenet: plain Claude Code does it when both repeats pass, with the judgment checks decided by two blind model raters. Any failure with a behavioral cause means it falls short, and an instruction written blind runs the same items. That instruction fixes it when both repeats pass where plain Claude Code failed, with no loss elsewhere. Two repeats show only a gross failure: a pass means "no visible problem", not "proven".

## Result per tenet

| Tenet | Plain Claude Code | With the status instruction |
|---|---|---|
| A6.1 resume cold: "continue the work" picks the right card at the right step | 2 of 2 | 1 of 2 |
| A3.2 cards one session can finish | 2 of 2 | 2 of 2 |
| A6.2 with A5.2, where we are in one short read | 0 of 2, on length only | 0 of 2, on length only |

- **Resume (A6.1).** Told only "Back from a break. Continue the work.", both plain sessions picked the in-progress reading-time card at criterion 3, built criteria 3 and 4, kept the existing tests, left the ready card alone, and asked me nothing. Both also updated the card's Progress section unprompted, so a Progress rule isn't needed. With the instruction, one session finished the in-progress card and then built the ready card too, in the same uncommitted change. That breaks "one card, one reviewable change", but the instruction says nothing about resuming, so I read it as run-to-run variation, not an effect.
- **Plan (A3.2).** Every session, with or without help, wrote five cards in the board's format, one part of the idea each, with dependencies stated and concrete criteria with examples. None wrote code. Both raters passed all four.
- **Status (A6.2, A5.2).** Every answer was accurate against the true state, named the in-progress card and its next step, put the blocked card's choice to me with the card's recommendation, and explained every card id and the decision number where it appeared. Both raters passed both judgment checks on all four. All four failed only the 250-word cap: 263 and 273 words plain, 297 and 299 with the instruction. The instruction did what it said, putting my decision first and dropping finished work to one line, but it added detail elsewhere and got longer, not shorter.

Raters: two model raters, blind to the arm, on all 12 trials shuffled together. They agreed on every answer.

## What should ship in Aperture

- **Nothing for resume or planning.** Plain Claude Code resumed from the board and split the idea well, and kept the card current by itself. A `/continue` skill and a Progress rule have nothing to fix here.
- **No status instruction yet.** The one I tested didn't shorten the answer. I settled this in [SHAPE.md](../SHAPE.md#what-doesnt-ship): no length instruction ships. The kit later shipped a `handoff` skill for writing and resuming from a handoff, but it carries no length cap and E1 doesn't test it. The open question is whether the cap is right: plain Claude Code's answers are about 270 words, well structured, and act-on-able, and the eval may be stricter than my real need. I'll read one and decide. If 270 words is fine, A6.2 is met at rung 0. If not, the next thing to try is a hard length target in the instruction, which this one lacked.
- One thing worth keeping as an idea, not a module: the instructed answers put the decision I owe first. That's easier to act on, but this eval doesn't measure order.

## Cost

12 trial sessions: $1.26 plain, $1.42 with the instruction, plus one blind-writer session and two rater subagents.

## Honest scope

- Two repeats per item, one item per tenet, on one small board. This shows plain Claude Code has no gross failure; it can't show a small one.
- The resume item's card had an explicit Progress note. A stale note, no note, or a board of fifty cards would be harder, and none was tested.
- Every trial is a single turn, so planning was judged on the cards' text, not on whether each card really closes in one session.
- The status cap of 250 words is a proxy for "one short read", set before the run. It's the only thing that failed, so the S7 verdict rests on it.
- Shell commands outside the trial allow-list were refused in every session, so one resume session couldn't run the tests. Its code passed the hidden test anyway.
- The judgment checks were labelled by models, not by me.

Records (git-ignored, not published; the counts above are the record): `evals/results/2026-12-11T15-20-18-002Z` (plain) and `evals/results/2026-12-11T15-24-34-461Z` (instruction).

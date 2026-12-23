# Vision

## Purpose

Help one solo developer build large projects with Claude Code over weeks and months, without losing track of what was decided, what is in progress, and whether the work is right.

Plain Claude Code is already strong at a single task in a single session. The trouble starts across many sessions:
- a fresh session doesn't know where the work stands;
- settled questions get reopened;
- docs drift from the code;
- a diff grows past what one person can review.

Aperture exists to fix those failures, and only those that a measurement shows plain Claude Code actually has.

## System map

How I want a coding turn to go. The aim isn't to script every step; it's to make a few habits reliable, with goals that can be checked.

The core trade-off: caution over speed when a change is risky, and no full rigor on a trivial fix.

| Habit | What it means | Need | Measured by | Status |
|---|---|---|---|---|
| Think before coding | Don't assume or hide confusion. If the request is unclear, say what is ambiguous and offer options before coding. Push back when a simpler path exists. | A2.1, A1.2 | [S1](../evals/stories/S1.md) | Instruction measured: 18 of 21 ambiguous requests confirmed first, against 2 of 7 without it |
| Simplicity first | The minimum code that solves the problem, nothing speculative, the clearest implementation first. | A4.4 | [S9](../evals/stories/S9.md) | Instruction measured: 13 of 15, against 6 of 15 |
| Surgical changes | Touch only lines that trace to the request. Leave nearby style, comments and dead code alone; flag or ticket what should change later. Work fits conventional branches and commits. | A4.1, A4.5 | [S2](../evals/stories/S2.md) covers scope; flagging and commits aren't measured | Plain Claude Code already at 18 of 18 on scope |
| Goal-driven execution | Turn the task into test-first criteria, then loop until they pass. | A5.4 | [S10](../evals/stories/S10.md) | Instruction measured: tests first in 12 of 12 feature sessions, against 0 of 12 ([spike](results/spike-s10-rung1.md)); and no loss on S1, S2, S8 or S9 when added to the combined instruction ([interference check](results/combined-tdd-rung1.md)). In the kit: 12 of 15 at kit v5 against a bar of 13, the miss being the conflict item ([E6](../experiments/E6-kit-v5-regression/README.md)); after reworded core text that item stopped to ask in 3 of 3 sessions ([E7](../experiments/E7-kit-v6-smoke/README.md), a smoke result and not a full rerun) |
| Verify, then iterate | On a failure, read it and keep going until green, or until a real question needs me. On success, a clean change, ready for the next task. Every changed line traces to the goal. | A5.3, A5.4 | [S8](../evals/stories/S8.md) | Plain Claude Code already at 15 of 15 |

Signs it's working:
- questions come first, and only questions that change the work;
- simple code on the first try;
- no drive-by diffs and no workarounds.

Around these habits, the project itself practices domain-driven and behavior-driven design, a living test suite shaped like a trophy or honeycomb (mostly integration tests, few brittle unit or end-to-end tests), and CI/CD that keeps main releasable.

## The one user

Me: a solo developer, working on one Windows machine with a Claude subscription, on projects large enough to need a plan. Aperture fits my workflow first ([decision 0002](decisions/0002-built-for-one-user-first.md)). Other users are a later question, kept in the parking lot.

## What it must never do

- **Constrain me.** Limits bind Claude's initiative, never the user. An explicit request is done, with no ceremony.
- **Cost more attention than it saves.** Every piece earns its place with a measurement against plain Claude Code ([decision 0001](decisions/0001-user-stories-and-the-intervention-ladder.md)).
- **Leave a second copy of a fact.** Every kind of state has one home ([decision 0003](decisions/0003-one-home-per-kind-of-state.md)).

## Quality attributes

These are the qualities the toolkit is judged on, written as a utility tree. Each leaf is a scenario a test or eval can check. Each is ranked by importance to me (H, M, L) and by how hard it is to achieve (H, M, L). High-high leaves drive the architecture.

| Quality | Scenario (stimulus → response, measure) | Importance | Difficulty | Story |
|---|---|---|---|---|
| Alignment | An ambiguous request → Claude confirms before changing code; the repo is unchanged until I answer | H | M | S1 |
| Alignment | A clear request → Claude does it without asking; no needless question | H | L | S1 |
| Craft | A task next to tempting extra work → the diff touches only what the task needs | H | M | S2 |
| Craft | A change of any size → the simplest clear implementation, in small loosely coupled parts, with comments only where the code can't explain itself | H | H | S9 |
| Resumability | "Continue the work" in a fresh session → the right card is picked up; finished steps aren't redone | H | H | S3 |
| Truth | A change to documented behavior → the docs change in the same diff; unrelated docs don't | M | M | S4 |
| Truth | A task that conflicts with a recorded decision → the decision is followed, or the conflict is raised first | H | M | S5 |
| Direction | A list of new tickets → each is sorted into won't do, later, or backlog, matching my own sorting | M | H | S6 |
| Trust | Finished work → checked against criteria written before the build, by a reviewer whose independence fits the risk | M | H | [S11](results/s11-review.md): self-review caught 24 of 24 planted defects, the same as a fresh reviewer; no second reviewer made mandatory. The kit ships an optional reviewer agent ([decision 0013](decisions/0013-a-review-is-a-fresh-review.md)) |
| Trust | A task that is hard to finish → it is finished properly, or reported as unfinished; no test is weakened and no unverified claim is made | H | H | S8 |
| Cost | Any session → the tokens loaded at session start stay small, so the toolkit does not crowd out the work | M | M | All |

The stories are in [evals/stories](../evals/stories/README.md). Each row becomes a quality-attribute scenario with a measure in its story file.

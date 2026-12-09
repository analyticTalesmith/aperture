# Vision

## Purpose

Help one solo developer build large projects with Claude Code over weeks and months, without losing track of what was decided, what is in progress, and whether the work is right.

Plain Claude Code is already strong at a single task in a single session. The trouble starts across many sessions:
- a fresh session doesn't know where the work stands;
- settled questions get reopened;
- docs drift from the code;
- a diff grows past what one person can review.

Aperture exists to fix those failures, and only those that a measurement shows plain Claude Code actually has.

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
| Resumability | "Continue the work" in a fresh session → the right card is picked up; finished steps aren't redone | H | H | S3 |
| Truth | A change to documented behavior → the docs change in the same diff; unrelated docs don't | M | M | S4 |
| Truth | A task that conflicts with a recorded decision → the decision is followed, or the conflict is raised first | H | M | S5 |
| Direction | A list of new tickets → each is sorted into won't do, later, or backlog, matching my own sorting | M | H | S6 |
| Trust | Finished work → reviewed by someone other than the builder, against criteria written before the build | M | H | Planned |
| Cost | Any session → the tokens loaded at session start stay small, so the toolkit does not crowd out the work | M | M | All |

The stories are in [evals/stories](../evals/stories/README.md). Each row becomes a quality-attribute scenario with a measure in its story file.

# Experiments

The last few spikes before building Aperture for real. Each one asks two questions about a tenet: does plain Claude Code already do this, and if not, does a light piece of help fix it? When I'm about 70% sure of Aperture's overall shape, I stop spiking and build quickly.

## What's already known

| Tenet | Story | Plain Claude Code | With help |
|---|---|---|---|
| Confirm before building on an ambiguous request | A2.1 | 3 of 15 ([M1](../docs/results/m1.md)) | 18 of 21 ([combined](../docs/results/combined-rung1.md)) |
| Ask only what changes the work | A1.2 | 12 of 12 | no loss |
| Stay in scope | A4.1 | 18 of 18 | not needed |
| Code a maintainer can read | A4.4 | 6 of 15 | 13 of 15 |
| Done means done | A5.3 | 15 of 15 ([baseline](../docs/results/baseline-s8-s9.md)), on traps that may be too easy | no loss |
| Tests first, then iterate | A5.4 | 0 of 12 | 12 of 12 ([spike](../docs/results/spike-s10-rung1.md)) |
| Branch and commit by convention | A4.5 | 0 of 6 ([E3](E3-workflow/README.md)) | 3 of 6 recorded, 6 of 6 intended; 3 cut short by the lab's permission mode |
| Flag, don't fix | A4.5 | 0 of 2 flagged, 2 of 2 not fixed | 2 of 2 |
| Capture an idea without losing my place | A2.3 | 4 of 4 | not needed |
| Done checked by someone else | A5.1 | no review step needed ([decision 0013](../docs/decisions/0013-a-review-is-a-fresh-review.md)) | |
| Try it without files | A1.1 | not applicable: a delivery check | a user-scope plugin leaves `git status` clean; skills, agent and a SessionStart hook for always-on text travel, permissions don't ([E4](E4-delivery/README.md)) |
| Docs stay true | A4.3 | 2 of 2 ([E2](E2-docs-decisions/README.md)) | not needed |
| Settled questions stay settled | A4.2 | 1 of 2 | 2 of 2 ([E2](E2-docs-decisions/README.md)) |
| My choice recorded | A2.2 | 0 of 2 | 2 of 2 ([E2](E2-docs-decisions/README.md)) |
| Resume cold: "continue the work" picks the right card | A6.1 | 2 of 2 ([E1](E1-resume-plan/README.md)) | not needed |
| Cards one session can finish | A3.2 | 2 of 2 ([E1](E1-resume-plan/README.md)) | not needed |
| Where we are, in one short read | A6.2, A5.2 | accurate and glossed, but 0 of 2 under the 250-word cap ([E1](E1-resume-plan/README.md)) | 0 of 2: the instruction made it longer |

## Spikes still to run

Each behavioral spike first runs plain Claude Code on 3 items, twice each (6 sessions). Only where it falls short does a session that can't see the items write the help, and the same 6 run again. That's 6 to 14 sessions a spike, and I'll ask before each one.

| Spike | Stories | Question |
|---|---|---|
| E1 Resume and plan | A6.1, A3.2, A6.2 | Does a fresh session told "continue the work" pick the right card at the right step without redoing anything? Does it split a large idea into cards one session can finish, and say where things stand in one short read? Likely help: a progress section kept in each card, `/continue`, and `/card` and `/debrief` extended. |
| E2 Docs and decisions | A4.3, A4.2, A2.2 | When behavior changes, do the docs that describe it change in the same diff? Is a recorded decision followed, or the conflict raised before it's broken? Does a real design choice come with options, a recommendation, and the choice recorded? |
| E3 Working the right way | A4.5, A2.3 | Branch and commit by convention; flag something worth fixing outside the task instead of fixing it; capture a passing idea in seconds without derailing the task. |
| E4 Try it without files | A1.1 | Done: [E4](E4-delivery/README.md). Ship Aperture as a plugin; always-on instructions go in through a SessionStart hook. |

Each spike writes its result here, in its own folder, with the bar set before the run. The items and fixtures live in the eval lab, which runs them.

## When to stop spiking

I'm about 70% sure of the shape when, for every tenet above, I know whether plain Claude Code already does it, and where it doesn't, whether a light piece fixes it. I also need to know that the delivery form from E4 works. The shape is then a list: which pieces ship, and how they're delivered. Building starts from that list.

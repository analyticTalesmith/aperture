# Spikes and kit checks

Two kinds of experiment live here. Spikes E1 to E4 were the last ones before building. Each asks two questions about a tenet: does plain Claude Code already do this, and if not, does a light piece of help fix it? Once I was about 70% sure of the shape, I stopped spiking and built the kit ([KIT.md](KIT.md)). E5 to E7 are the kit's regression checks: they test that the kit keeps the gains the spikes measured.

Raw run records under `evals/results` aren't published. The counts in these pages are the record.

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

## The spikes and kit checks

Each behavioral spike first ran plain Claude Code on 3 items, twice each (6 sessions). Only where it fell short did a session that couldn't see the items write the help, and the same 6 ran again.

| Experiment | Status | Stories | Question |
|---|---|---|---|
| [E1 Resume and plan](E1-resume-plan/README.md) | Done | A6.1, A3.2, A6.2 | Does a fresh session told "continue the work" pick the right card at the right step? Does it split a large idea into cards one session can finish, and say where things stand in one short read? |
| [E2 Docs and decisions](E2-docs-decisions/README.md) | Done | A4.3, A4.2, A2.2 | When behavior changes, do the docs that describe it change in the same diff? Is a recorded decision followed, or the conflict raised before it's broken? Does a real design choice get recorded? |
| [E3 Working the right way](E3-workflow/README.md) | Done | A4.5, A2.3 | Branch and commit by convention; flag something worth fixing outside the task instead of fixing it; capture a passing idea without derailing the task. |
| [E4 Try it without files](E4-delivery/README.md) | Done | A1.1 | Can Aperture ship as a plugin, with the always-on instructions going in through a SessionStart hook? A technical check with no arms. |
| [E5 Kit regression](E5-kit-regression/README.md) | Done | S1, S5, S9, S10, S12, S16 | Does the kit, delivered through its plugin, keep every gain the spikes measured? Includes the fixes and reruns that got it there. |
| [E6 Kit v5 regression](E6-kit-v5-regression/README.md) | Done | S1, S5, S9, S10, S12, S16, S18 | After a lot of untested guidance was added, did any measured habit regress? |
| [E7 Kit v6 smoke check, and the hook](E7-kit-v6-smoke/README.md) | Done | S22, S10, S16 and spot checks | Does the newest wording work at all, and did E6's two misses move? Includes the review-after-edit hook. |

Each experiment writes its result in its own folder, with the bar set before the run. The items and fixtures live in the eval lab, which runs them.

## When I stopped spiking

I stopped when, for every tenet above, I knew whether plain Claude Code already does it, and where it doesn't, whether a light piece fixes it. I also needed to know that the delivery form from E4 works. The result is [SHAPE.md](SHAPE.md), and what I built from it is [KIT.md](KIT.md).

# Aperture's shape, after the spikes

> **A snapshot from 2026-12-11, superseded.** This is what the evidence said to build before the kit existed. [KIT.md](KIT.md) describes what I built, including the skills this page says don't ship, and [E5](E5-kit-regression/README.md) to [E7](E7-kit-v6-smoke/README.md) re-measured the kit. The body below is unchanged, so it records what I thought then.

*2026-12-11. What the evidence says to build, from M1, S8 to S11 and spikes E1 to E4 (the [table](README.md#whats-already-known) has the numbers). I'm about 70% sure of this shape, which is the point where I said I'd stop spiking and build.*

## The one finding that shapes everything

Plain Claude Code on `claude-opus-5-5` already does most of what Aperture set out to add:
- stays in scope;
- asks only what changes the work;
- finishes honestly;
- keeps docs true;
- captures a passing idea;
- resumes a half-done card;
- splits work into cards;
- reports status accurately.

Aperture's value is a short list of habits it reliably lacks. Each has a measured fix, and every fix is a few lines of always-on instructions. No skill, program or agent has yet earned a place by evidence.

## What ships

**Delivery: a plugin installed for one user** ([E4](E4-delivery/README.md)). Trying it adds nothing to a repo, and removing it leaves `git status` clean. A session-start hook injects the always-on instructions. They total about 6,700 characters, under the hook's 10,000-character limit.

**Always-on instructions, every one measured against plain Claude Code:**

| Instruction | Plain | With it | Source |
|---|---|---|---|
| Confirm what's meant before building on an ambiguous request | 3 of 15 | 18 of 21 | S1 |
| Write the simplest code a maintainer can read | 6 of 15 | 13 of 15 | S9 |
| Write and run failing tests before the code | 0 of 12 | 12 of 12 | S10 |
| Read recorded decisions first, follow them or raise the conflict, and record a choice I make | 1 of 2, 0 of 2 | 2 of 2, 2 of 2 | E2 |
| Branch before committing, use Conventional Commits, and flag outside problems instead of fixing them | 0 of 6 | 6 of 6 intended | E3 |

These are the spike numbers. [E5](E5-kit-regression/README.md) is the kit's re-measurement of each one.

**User settings, shipped as a snippet to paste,** because a plugin can't carry them:
- the permission lists;
- turning off the automatic "Co-Authored-By" commit line (E3).

**Project folders, created only when first used, never on install:**
- `docs/decisions/` for decision records (E2 needs it);
- a parking file for ideas (E3);
- `board/cards/` for cards (E1), a folder in the user's own project, not in this repo.

**The reviewer agent,** as an optional fresh-context review. [Decision 0013](../docs/decisions/0013-a-review-is-a-fresh-review.md) says a review, when one happens, runs fresh.

## What doesn't ship

- The kit's unmeasured rules and skills: `/card`, `/continue`, `/debrief`, `/goal-first`, `/debug`, `/decision`, `/ready-pr`, and the path-scoped writing rule. Plain Claude Code already plans, resumes and reports. The test-first and decisions instructions cover the rest. A skill comes back only when a real failure shows it's needed.
- A mandatory review step (S11).
- A status-length instruction. Plain status replies ran about 270 words against a 250-word cap I set beforehand. They were accurate, and every reference was explained. An instruction made them longer, so I'll judge length in real use instead.

## Open questions, settled while building

1. **Do the instructions work as well through the hook as in CLAUDE.md?** E4 showed hook text is followed, not that it's as effective. The first build card reruns S10 through the plugin, paired against CLAUDE.md.
2. **Do the five instructions interfere once combined?** S1, S9 and S10 were combined without loss. E2 and E3 were measured alone.
3. **Main-line name:** the workflow instruction says `main`, but some of my repos use `dev`. The project's root CLAUDE.md should name it, and the instruction should defer to that.

## What the evidence doesn't cover

- **Small samples:** 2 to 6 sessions per arm in the spikes. They show whether a habit exists, not how reliable it is.
- **Small fixtures:** one test library and small boards. Large repos, stale progress notes and long-running projects are untested.
- **Model raters, not me,** labelled the judgment checks.
- **Lost records:** E1's raw trial records were deleted with its worktree. Its write-up and scores remain.

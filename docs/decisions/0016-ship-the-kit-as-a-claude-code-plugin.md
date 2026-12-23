# 0016. Ship the kit as a Claude Code plugin, with its core injected by hooks

Status: accepted
Date: 2026-12-11 · Revisit when: Claude Code changes how plugins load context, or a hook-delivered core measures worse than the same text in CLAUDE.md · Confidence: medium
Door: two-way

*Reconstructed on 2026-12-22 from the code, its history and the E4 write-up. The comparison of forms is sourced from [E4](../../experiments/E4-delivery/README.md); whether forms beyond those three were weighed (an MCP server, a standalone CLI) isn't recorded, so their place below is my inference.*

## Decision
Aperture ships as one Claude Code plugin, `aperture`: an always-on core injected by SessionStart hooks, skills (mostly started only when I ask), a reviewer agent and a review-after-edit hook, installed once at user scope from a local marketplace. It's the only form that leaves a repo untouched and updates every repo from one place. The cost is that the core reaches Claude through a hook rather than as a `CLAUDE.md`, the form the instructions were first measured in.

## The problem
The measured instructions and the runbooks had to reach every project I work in, without adding files to those projects, and stay one copy so they don't drift.

## What mattered
1. A repo stays clean: install, use and remove leave `git status` empty (story A1.1).
2. One copy to update for every repo.
3. The measured instructions keep working in their new place.

## Options I considered
- **Do nothing (copy a `.claude/` folder into each repo):** the instructions stay in the form they were measured in, but each repo gets a folder, and the copies drift.
- **A plugin plus a small per-repo file:** buys nothing the plugin lacks; project facts already belong in the project's own `CLAUDE.md`.
- **A plugin (chosen):** E4 showed install, use and removal leave the repo clean, and the hook's text is followed.
- **An MCP server or a standalone CLI (inferred, not recorded as weighed):** neither delivers always-on instructions or skills natively; the earlier V2 built a CLI and it was more machinery than the work needed.

## Consequences
- Good: one install serves every project; `claude plugin update` updates all of them.
- Good: E5 found the hook-delivered core does what the same text did in `CLAUDE.md` for the habits it measured (S10 14 of 15 both ways).
- Bad: Claude Code caps each hook's context at 10,000 characters, so the core is split across two hooks and every addition competes for room.
- Bad: plugin behaviour depends on Claude Code's plugin system, which changes between releases.
- Exit cost: low. The same text can be copied into a `CLAUDE.md` and the skills into `.claude/skills/`.

## How I check it
`test/kit-hook.test.ts` checks each hook prints valid context under the limit, with the measured sections word for word. The kit's regression checks (E5 to E7) run with the plugin installed the way a user installs it.

## Advice received
None recorded.

## Prediction and result
Prediction: none was written; this record is reconstructed after the fact.
Result, 2026-12-22: E5 to E7 ran on the installed plugin; see [E7](../../experiments/E7-kit-v6-smoke/README.md) for the latest.

## Links
[E4](../../experiments/E4-delivery/README.md), [kit plan](../../experiments/KIT.md), [kit README](../../kit/README.md), [0001](0001-user-stories-and-the-intervention-ladder.md), [0018](0018-the-kit-track-replaces-milestones-m2-to-m7.md).

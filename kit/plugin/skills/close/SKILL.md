---
name: close
description: Close out a card's work: check done against its journeys, prune tests, update docs, review by risk, write the PR summary. Use when a card's implementation is finished, before a PR.
---

# Close

## What it's for

No surprises in a pull request (PR) (standard 20, [the standards](../../reference/standards.md)). When the user sits down to review, everything in the change traces to the card, its story, the design or an established standard, and the summary tells the truth. It draws on standards 16 (tests and gates), 17 (care scales with risk), 5 (docs) and 19 (a clean workspace).

Failure looks like "done" when a user still can't do the thing, scaffolding tests bloating the suite, gates skipped without a word, stale docs, an unreviewed high-risk change, leftover scratch work, or a summary that hides what wasn't verified. Success looks like a card that is done in the user's sense, a lean suite, the right gates run, true docs, a review at the right tier, a tidy workspace, and a summary the user can trust.

Claude may invoke this when it finishes a card's work. It never merges, pushes or opens a PR on its own initiative unless the user's setting says so (standard 22).

## Stages

**1. Is it actually done?**
Goal: confirm the card's scenarios work end to end, not that the code exists. Use inversion: how could every scenario pass while a user still can't do the thing (an editor with no way to reach it, a state with no exit)? Exercise the journey as a user would, as far as the project allows. Judgment work (content, prompts, knowledge, copy, design guidance) is done when it meets its definition of good on review and the user has read samples, not when invented tests pass. Branch: if a journey fails, go back to building. If something can't be checked here, mark it unverified; don't call it done.

**2. Is the change only what was meant?**
Goal: the diff holds nothing the user can't trace. Read it against the card and the base branch. Look for drive-by edits, mixed concerns in one commit, debug output, dead code, stale notes, and any test weakened, skipped or removed (the floor, standard 18). Check too for a workaround not marked as temporary with its ticket, a comment that excuses the code instead of stating its intent, and new public code without a docstring: later sessions copy what they find ("Quality compounds", in the governing principle). Then review the change yourself through the lenses it calls for (standard 17): correctness; security where input, identity, access, secrets or data cross a boundary; performance only if the card said what fast enough means; maintainability by the project's linter and conventions. Each finding gets a way forward: a fix, a refactor, or, when the design itself is the risk, a redesign put to the user with its trade-off. Fix, split or list each; ask where the call is the user's. Bugs found on the way go in their own commits or become cards, and new ideas go to the inbox.

**3. Is the suite lean and true?**
Goal: confidence at reasonable cost, for the code with behavior. The red-green tests written while building are scaffolding; keep what guards user behavior and business rules at the cheapest level that can still catch a break, and merge or drop the rest, including tests of what can't break, then run the suite this stage calls for. Higher risk earns deeper checks. Report any run that tested nothing as untested, not passed.
Then the gates (standard 16): run those the change can affect, such as contract tests for a shared interface or a dry run for a migration, not every gate for every change. Name each gate skipped with its reason, in the summary.

**4. Do the docs and decisions agree with the code?**
Goal: the living docs describe what now exists, and configuration examples and runbooks changed with the code. Apply the `docs` skill, and promote whatever this card's ephemeral work settled ([which document, when](../../reference/documents.md)). List every decision that code or docs now contradict, or that was made in conversation and never recorded; hand those to `decision` or to the user.

**5. Does the risk tier call for a fresh review?**
Goal: care proportionate to risk. Low risk: a glance. Moderate: a fresh review when tests alone can't verify it. High (production data, money, security, credentials, irreversible change): always, plus the user's approval. When one is called for, brief the `aperture:reviewer` agent with the card, the story and the change, and not your own account of it. Every finding is fixed, ticketed, asked about, or rejected with a reason.

**6. Tidy, then tell the truth.**
Goal: the workspace shows only what's live (standard 19): remove your finished scratch files, stale branches and worktrees you made; commit the work being kept, and name anything left uncommitted with where it is; list what you can't safely clean up. Then write a short PR summary: what was verified and what wasn't (with gates skipped), the risk, how to roll back, and what's not done. Lead with what needs the user.

## Defaults when the project has none

- A branch per card or piece of work when there's a remote, collaborators or a review, or the work is risky, long-running or parallel; in a solo repo with no remote, a small change can go straight to the main line. Conventional Commits, one thing per commit, each leaving a working program.
- Summary headings: what and why (linking the card); how it was checked; risk and rollback; not done.
- Without a pipeline: related tests while editing, plus static checks before a commit; the unit and integration suite before merging; end-to-end, a smoke test of the built artifact and mutation testing of risky code before a release.

## Precedence

The project's own standards and practices win over anything here: its branching, commit style, PR template and test practice. A project may add its own prescriptive rules to this runbook (for example, a required checklist); follow them.

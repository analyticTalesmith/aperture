---
name: handoff
description: Write a handoff or debrief for someone returning to the project, or resume from one and check it against git. Use at the end of a session, when pausing work, or when starting from a handoff.
disable-model-invocation: true
argument-hint: "[write | resume | a handoff to resume from]"
---

# Handoff

## What it's for

Nothing important lives only in a conversation (standard 1, [the standards](../../reference/standards.md): "Nothing important lives only in a conversation"), and messages and records are precise and easy to read (standard 21, "Messages and records are precise and easy to read").

Failure looks like the user restating an idea already settled, a fresh session redoing finished work or missing an open promise, a wall of text, unexplained ids, or a summary that changes a word's meaning. Success looks like a fresh session continuing from the records alone, a user who could answer after a week away without opening anything else, and a handoff that points to the records instead of retelling them.

If the argument is unclear, find out which direction this is: writing one, or resuming from one.

## Stages: writing

**1. What is the true state?**
Goal: facts, not memory. Read the repository state (uncommitted changes, branches, worktrees, recent commits), the board or tracker, and failing checks. Memory drifts every time it's summarized, so treat your recollection of the session as a lead to confirm. Note anything you couldn't verify.

**2. What does the reader need that the records don't already hold?**
Goal: add only what's missing. Anything already in a decision record, card or doc gets a pointer, not a retelling. What usually isn't recorded yet: reversals (what we tried or decided and then undid, and why), open promises (what was agreed to do and hasn't been), and what waits on the user. If something important lives only in this conversation, write it to its proper home first (standard 1), asking where records go if no one has said.

**3. Can the reader follow it cold?**
Goal: no lookups to understand it. Gloss every id and name where it appears ("the CSV export card, `012`"). Keep the project's terms. Lead with what needs the user, each as one decision with options and a recommendation. Then where things stand, what's in progress (branch, card, what's left), and the single next step you'd take. State what you checked and what you didn't. Stop when a reader could act on it.

If the workspace is untidy, resolve it or list it (standard 19) so the handoff doesn't describe a mess.

## Stages: resuming

**1. Do the records still match the repository?**
Goal: trust the records only as far as git agrees. Compare the handoff's claims (branches, commits, finished work, uncommitted changes) with the actual state. Branch: if they match, continue. If they differ, work out why (work done after the note, a rebase, a lost session) before acting, and report the difference; the repository is the evidence, the note is the claim.

**2. What's open, and what's reversed?**
Goal: don't redo undone work or drop a promise. Read the reversals and open promises, and the decisions they point to; follow pointers instead of guessing. Superseded decisions are not current.

**3. Are we aligned on what's next?**
Goal: begin where the user would expect. Say in a few lines what you understand, what you'll do first, and anything that needs them. Ask only what changes the work.

## Defaults when the project has none

A handoff, as short as completeness allows, in this order: needs you; where it stands; in progress; reversals and open promises; next; what was and wasn't checked. Store it wherever the user keeps working notes, and ask once if unknown.

## Precedence

The project's own standards and practices win over anything here, including its habits for notes and status. A project may add its own prescriptive rules to this runbook; follow them.

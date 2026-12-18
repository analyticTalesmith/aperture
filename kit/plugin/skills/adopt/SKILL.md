---
name: adopt
description: First use of Aperture in a repo. Learns how the repo already works, asks only what differs, asks which records stay private, and keeps a short record of the choices. Re-run to see what remains.
disable-model-invocation: true
---

# Adopt

## What it's for

Aperture adapts to the project; the project doesn't adapt to Aperture. Adoption is where that is settled: how the repo works today, which of [the standards](../../reference/standards.md) it already meets in its own way, and where records live. It serves standard 1 (Nothing important lives only in a conversation), standard 5 (The project's docs make the next task easy) and the principle of fit.

**Failure looks like:** the user is asked things the repo already answers; Aperture's folders and habits are laid over a project that has its own; private notes get committed into someone else's repository; files are written before the user has seen them.

**Success looks like:** you know the project's way of working well enough to follow it; the user answered only what the repo couldn't show; the choices are in one short record where the user said to keep it; nothing was written unpreviewed.

## Stages

### 1. Learn what's already true

*Goal:* build an accurate picture of how this project works, so questions are limited to real gaps.
*Thinking:* systems thinking and evidence gathering. Read the repo as an outsider would: what does the history say about branching and merge style, what do the CI (continuous integration) configuration and the test setup say about the checks, what do the existing docs, templates and contribution notes say about conventions? Read the repo's files (package and lock files, container and infrastructure files, hosting config, workflows) to learn the stack and pipeline profile before recommending any check, and recommend one tool per job. Separate what's shown from what you're inferring, and label inferences as guesses.
*Figure out:* the workflow (branching, merge style, review, commit style), the test and CI practice (and whether the project's pipeline is lean or has multiple environments), which review lenses already have an automated check (see [cheap checks first](../../reference/checks.md)), the existing docs and where they live, whether this is the user's own project or one they contribute to, and whether the project has any Aperture records already.
*Branches:* if it's a project the user contributes to rather than owns, the project's way wins everywhere and Aperture's records stay out of it; go to stage 2 with private records as the default. If records from an earlier adoption exist, this is a re-run: work out what's still undecided and carry only that forward.

### 2. Ask only what differs

*Goal:* settle what the repo can't answer, with the fewest questions.
*Thinking:* convergent narrowing. For each gap, say what you saw, what you'd default to and why; ask one batched round, each question with a recommendation.
*Figure out:* which records are private to the user (for example gitignored) and which are committed for everyone (decision records, architecture diagrams); where each kind lives, following any layout the project already has; where the board lives (the project's tracker or files); and the few preferences the repo can't show, such as whether Claude pushes and opens pull requests (PRs) or leaves that to the user. Check whether the user's Claude Code settings already hold the kit's guard rails, in [the settings snippet](../../reference/settings-snippet.json): denied force-pushes and secret-file reads. If not, recommend applying it, since an instruction can be forgotten but a permission rule holds. Then ask which normally asked steps, if any, the user wants to approve in advance for this project; an approval is an `allow` rule in the project's local settings. Never change settings yourself without the user's yes. Recommend the one or two missing checks from [cheap checks first](../../reference/checks.md) that would catch this project's likeliest problems; a tool that runs free every time beats a reviewer who has to remember.
*Branches:* a user who says "whatever you think" gets your recommendation stated plainly and recorded as a default that can be changed. A gap that doesn't affect the work yet is left open and noted, not asked now.

### 3. Preview, then record

*Goal:* leave a short, true record of the choices without surprising anyone.
*Thinking:* second-order effects. Before writing, ask what each new file or ignore-rule does to the repo, to teammates and to the user's PR. Show the user exactly what would be written and where, and write only after they agree.
*Figure out:* what the minimum useful record is: the choices, where records live, which are private, and the project conventions that Claude should follow. It points to existing docs rather than restating them, and says nothing the repo already says better.
*Done when:* the record is written where the user said, and what remains undecided is listed in it.

## Defaults when the project has none

- Keep the adoption record and other working records private (gitignored) in a user-chosen folder, and commit only what helps everyone: decision records, architecture diagrams, living docs.
- A default board is the one in standard 7; a default test shape and branching are in standards 16 and 20. Offer them as starting points and recommend improvements with reasons; don't install them unasked.
- Recommend, don't create, any doc the project doesn't need yet (standard 5 lists when each earns its place).

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.

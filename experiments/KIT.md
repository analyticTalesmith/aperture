# The Aperture kit: plan (draft 2)

**Kit built (2026-12-11).** The kit now exists as a working plugin in [`kit/`](../kit/README.md): the always-on core (6,876 characters, about 1,700 tokens), the full standards as a reference, all 13 runbook skills, the reviewer agent and the settings snippet. Blind writer sessions wrote the text from `kit/source/`, which holds copies of this plan, the standards and the measured instructions. I installed it into a throwaway configuration: the skills, the agent and the hook's context all appeared, and removing it left the test repo's `git status` clean. The measured checks haven't been rerun through the plugin yet (step 2 of "How it's checked").

*2026-12-11. A plan, nothing built yet. Revised after the review of my design notes, and again so that every part states goals, failures and successes rather than steps.*

## What it is

A zoomed-out version of Aperture, made of plain Claude Code parts that work in any stack and any project: a small always-on instruction file, skills that act as runbooks, and a reviewer agent. Claude adapts each runbook to the project it's in. There's no CLI and no fixed file system: the earlier deterministic setup worked once, for one project, and isn't required.

It carries [the standards](STANDARDS.md), applied through tiered, adaptive rigor.

## What a runbook is here

A runbook maps the thinking a high-level process needs, stage by stage: shaping a card, gathering requirements, designing, closing a cycle, planning a release. Each stage says:
- **its goal:** what we're trying to understand or settle at this point, and why;
- **the thinking it calls for:** first-principles thinking, second-order effects, systems thinking, divergent brainstorming or convergent narrowing;
- **what we need to figure out** before we know what to figure out next.

Questions appear as examples of that thinking, not as a checklist. What's learned in one stage decides where the next goes, so two runs can take different paths. Each stage ends when its goal is met well enough for the risk at hand.

It isn't a standard operating procedure with fixed steps, and it isn't an agent workflow with a typed output schema.

**Projects may be prescriptive; Aperture isn't.** A project can add its own standards to a runbook ("in this repo, every migration gets a dry run against a snapshot"), and Claude follows them there. Aperture itself never prescribes the how.

For example, shaping a card starts with understanding the need: what the user is trying to do, and why now. If the need is vague, the next stage is clarifying it. If it's clear, the next stage is understanding the blast radius: what this touches, what depends on it, and how hard it is to undo. That decides whether design thinking comes before planning the tests.

## Design rules for the kit itself

The kit follows its own mechanism ladder.
- **Goals, not steps.** Every skill states what it's for, what failure and success look like, and the defaults for a project with no practice of its own. It adapts to the repo it's in, follows that repo's existing practices, and recommends improvements rather than imposing them.
- **Records go where I choose.** On first use, `adopt` asks which records stay private (for example, gitignored) and which are committed, such as decision records and architecture diagrams.
- **The always-on part stays small,** at about 1,600 tokens. A line belongs there only if:
  - its failure is costly;
  - the failure recurs across stacks;
  - no check can catch it.

  Instructions Claude already follows without being told are left out, and positive recipes beat prohibitions.
- **Everything else loads on demand.** The standards' detail lives in a reference the skills read when they need it, not in every session's context.
- **Skills are mostly user-invoked.** A skill that's meant to trigger on its own must be shown to trigger.
- **Every part earns its place.** A part ships only once it's shown to help compared with plain Claude Code, and to fire when it should. It's retested on each new model, and switched off when the model no longer needs it.
  - Change, 2026-12-22: the kit didn't hold to this. The core's measured sections were measured, but several skills and later additions shipped on a smoke test or on none, because I use the kit daily and found them worth having. [The kit's README](../kit/README.md) says which parts are measured and which aren't.
- **Runbooks state goals and success criteria per step,** with no role-play personas. A step becomes its own skill only when two or more runbooks use it.
- **What already measured well is carried over verbatim** from the existing kit:
  - the "Handling requests" section (confirm before building, and the one-way-door triggers);
  - "Writing code a maintainer can read";
  - "Working test-first".

  Together these held across 81 paired sessions.

## Parts

| Part | What it holds | Loaded |
|---|---|---|
| `CLAUDE.md` core | The governing principle in a few lines, the measured instructions, the floor, and a pointer to the project's docs index. | Every session, by hook |
| `reference/standards.md` | The full standards, for skills and for Claude to consult. | When a skill or task needs it |
| `skills/adopt` | First use in a repo: learn its workflow, branching, merge style, CI and existing docs. Ask only what differs, preview before writing anything, and propose only what remains on a re-run. | On request |
| `skills/card` | Turn a request into a ready card: read-back, glossary mapping, story, journeys, test plan, risk tier, write scope, what's open. Split if it's too big. | On request, or when a request is vague |
| `skills/cycle` | Plan a cycle: its goal or hypothesis, its branches and cards, the order by value, and the cut line. Close it with accepted, unfinished and unverified work stated apart. | On request |
| `skills/board` | Keep the board tidy: triage the inbox, review the icebox, record rejections with reasons, and recommend the next card. | On request |
| `skills/spike` and `skills/mvp` | The hypothesis before the run, the smallest test, the result, and the decision. Spike code stays out of the product. | On request |
| `skills/debug` | Reproduce the bug, write a failing test, fix the root cause. | On request, or on a bug report |
| `skills/decision` | Write a decision record: the door, the options including doing nothing, the reason, and what would reverse it. | When a one-way door comes up |
| `skills/close` | Check done against the card's journeys, prune the red-green tests into the living suite, update the living docs, list unreconciled decisions, and write the PR summary. | At the end of a card |
| `skills/docs` | Keep the living docs true: run the doc triggers, flag stale docs, and keep the indexes current. | On request, or from `close` |
| `skills/handoff` | A handoff or debrief that points to the records, lists reversals and open promises, and checks itself against git on resume. | On request |
| `skills/release` | Plan a risky release: a rollback first, then shadow, canary, blue-green and full, as the risk calls for. | On request, high risk only |
| `skills/retro` | The end-of-cycle retrospective, proposing improvements for my approval. | On request |
| `agents/reviewer` | A fresh reviewer with only the card, the story and the change, and a brief set before the build. Findings come back with a disposition. Required for high-risk work. | From `close`, by risk tier |
| Settings snippet | The allow and deny lists (deny force-push, `reset --hard`, and reading `.env`), and no co-author line on commits. Pasted in by me. | — |

## Candidate: role runbooks

**The idea.** Runbooks that bring a senior perspective to a moment of the work, the way a staff engineer, an architect or a product designer would. Each states what that role cares about and why, what failure and success look like, and the questions it asks. None prescribes steps.
- **Architect:** boundaries, data ownership, one-way doors, how the system changes over five years.
- **Staff engineer:** sequencing, risk, the cost of the suite and the pipeline, tech debt worth paying.
- **Designer:** the user's journey, accessibility, and whether the feature can actually be reached and used.

**Why it might not be needed.** Claude already takes on these perspectives when asked. Plain Claude Code planned and split work well in E1. A role runbook earns a place only if, used at the right moment, it catches something plain Claude Code misses, like the Google Drive clone's editor that no user could reach from the file explorer.

**How it's decided.** Same bar as every other part. Write one, most likely the designer's journey check at a card's close, as goals and failures. Then compare it with plain Claude Code on a task where the gap is a missing user path. Ship it only if it helps.

## Delivery

A user-scope plugin, as [spike E4](E4-delivery/README.md) showed works. It carries the skills and the reviewer agent, and a session-start hook injects the `CLAUDE.md` core. Plugins can't carry path-scoped rules, so those move into the skills. The settings snippet stays a paste-in, because gates must be real permissions I set, not words Claude could type.

## How it's checked

1. The parts are written by a session that can't see the evals (decision 0012), from the standards and the carried-over text.
2. The measured checks are rerun through the plugin, against their earlier results:
   - clarify first (S1);
   - readable code (S9);
   - tests first (S10);
   - decisions (S5);
   - workflow (S12).

   Any that drop get fixed before use.
3. Each skill gets a small check that it fires when it should and helps when it does.
4. The long-horizon standards are judged in real use on my own projects. Lessons go through the retro skill.

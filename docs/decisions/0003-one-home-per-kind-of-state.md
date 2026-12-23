# 0003. Give each kind of state one home, and keep no decision ledger

Status: accepted
Date: 2026-12-08 · Revisit when: M2 closes, using the S3 and S5 results · Confidence: medium
Door: two-way

## Decision

I keep no decision ledger. Every kind of state has exactly one home, and I change a fact where it lives instead of appending a new copy. V2's ledger copied facts that lived elsewhere, and the copies drifted apart. The cost of dropping it is that a small decision made in chat can be lost if nobody puts it in its home.

## The problem

V2 recorded every decision as a numbered round in a ledger, while the same facts also lived in the principles, the story map and the cards. The ledger became a second system of record, and by 655 rounds nobody could read it. Nothing measured whether it helped a session resume beyond what the board, git history and Claude Code's own resume already give.

## What mattered

1. Truth: no fact has two versions that can disagree. When Claude reads two versions, it has no way to know which is current.
2. A fresh session resumes correctly.
3. Writing a record costs little.
4. A public reader can follow the records.

## Options I considered

- **Do nothing:** keep a ledger.
  - Pro: a full history.
  - Con: a second home for every fact, more expensive to write over time, and unreadable at length.
- **One home per kind of state.**
  - Pro: meets criterion 1 by construction.
  - Con: small decisions can go homeless.
  - Chosen.
- **A slimmer ledger, only for decisions recorded nowhere else.**
  - Pro: catches homeless decisions.
  - Con: "recorded elsewhere" is a judgment made every time, so the ledger grows back.

### Where each kind of state lives

| Kind | What it holds | Its home |
|---|---|---|
| Choices | Architecture and product decisions | Decision records |
| Definitions | Rules, vocabulary, design | The living doc that defines it, edited in place |
| Task calls | Scope calls and decisions within one task | The card. Its PR links to the card and doesn't repeat it. |
| Workflow state | Where work stands: column, sprint, ice box, backlog | The board |
| Undecided ideas | Questions with no commitment yet | The parking lot |
| History | What happened, in order | Claude Code session logs and git history; never copied into docs |
| How to do things | Procedures | CLAUDE.md and skills, which are product modules under eval |
| What I learned | Lessons | Retros, postmortems and case-study chapters |
| My preferences | How I like to work | Claude's memory: private, so never the only home of anything a reader needs |

Claude's context window is rebuilt from these homes each session. It is a view, not a home.

**Claude's memory** follows the same rule:
- Claude proposes a memory, and I approve it.
- Each memory links its source.
- I review memories at each milestone close.
- The memory index loaded into every session stays small.
- A changed fact replaces the old one; it is not appended.

## Consequences

- Good: one place to look and one place to change.
- Good: the repo has short records instead of a long log.
- Bad: a small chat decision with no obvious home can be lost.
- Bad: the order of small decisions over time is only in git history and session logs.
- Exit cost: low. A ledger could be added back in an afternoon. I accept no lock-in.

## How I check it

- Stories S3 (resume cold) and S5 (honor a recorded decision) measure the outcome. If decisions get lost, this record moves to re-evaluate.
- A docs check that flags a definition stated in two living docs is planned for M2.

## Advice received

None yet.

## Prediction and result

- Prediction: S3 and S5 pass at rung 1 or 2 without a ledger.
- Result, 2026-12-22: S3 and S5 ran as spike E1 and E2, not as part of an M2 close. Resuming cold picked the right card in 2 of 2 sessions with plain Claude Code ([E1](../../experiments/E1-resume-plan/README.md)). Honoring a settled decision was 1 of 2 with plain Claude Code and 2 of 2 with help, and recording my choice was 0 of 2 and 2 of 2 ([E2](../../experiments/E2-docs-decisions/README.md)). These are 2-item samples, so they show a direction, not a rate. The decision stands. The docs check for a definition stated in two docs was not built.

## Links

[0001](0001-user-stories-and-the-intervention-ladder.md), [work model](../work-model.md), [writing rules](../writing.md).

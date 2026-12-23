# Work model

How work is planned and tracked, both for this repo and for the kit's skills. This repo's own board was a private working tool, and it is not published. The product form of these ideas is the kit's `board` and `card` skills ([kit/](../kit/README.md)), which adapt to each project. The board columns, the work-in-progress limit, the handoff packet and the adapters below describe my working model, not a shipped feature. Each part is a hypothesis: it stays in the product only if the evals show it helps ([decision 0001](decisions/0001-user-stories-and-the-intervention-ladder.md)). The life cycle is drawn in [state-card.md](architecture/state-card.md).

## Intake and triage

A **ticket** is raw intake of any kind: a feature request, a bug, noticed tech debt, a technical task or a question. Triage gives every ticket one of three outcomes:

| Outcome | Meaning | Carries |
|---|---|---|
| Rejected | I will not build it | A reason, and a link if it is a duplicate |
| Ice box | I will build it, but not yet and not this sprint. It is committed, but not yet refined, ranked or in the product backlog. | A promote trigger when one exists, for example "after slice 2 ships"; otherwise it waits until I pull it |
| Product backlog | Committed and ready to refine and rank | Value, size, and a link to the story map |

The ice box keeps committed-but-later work out of the backlog, so the backlog stays short enough to rank. At sprint planning and review, Claude reviews the ice box and proposes promoting items whose trigger is met or that now matter more. An item's story isn't shaped until it's promoted.

Ideas that are not yet committed at all go to the parking lot, not the ice box.

When Claude notices a bug or debt in the middle of a task, it writes a ticket and stays on the current card. That keeps the diff reviewable without losing what was noticed.

## Planning

- **Story map:** activities, then steps, then stories, with release slices drawn across them. It shows what a slice delivers end to end, so a slice is never a pile of unrelated parts.
- **Product backlog:** ordered cards. The order weighs value (to the user, and paying down debt) against effort, complexity and uncertainty. Sizes use a coarse scale, because finer estimates aren't more accurate.
- **Sprint backlog:** the cards pulled for one sprint goal, which is one slice or part of one.
- **Sprint review and retro:** the moment work is called done. The outcome is persevere, pivot or stop. When it changes direction, it becomes a decision record. V2 had no such moment, so nothing could be called finished with confidence.

## Cards and the board

- Board columns: ready, in progress (with a work-in-progress limit), review, done. The limit stops many half-finished cards from hiding a stall.
- Each card is one task, and one session owns a card at a time, so two sessions never edit the same work.
- A card holds its acceptance criteria (Given-When-Then for stories), a test plan and a handoff packet.
- **The handoff packet** lets a fresh session resume without asking me to retell the state. Its fields are fixed, so nothing is forgotten:
  - status;
  - a summary;
  - verified facts, each with its source;
  - commits and PRs done;
  - the pending question;
  - what not to do;
  - the next step;
  - where to report back.

  Its quality is measured as the **re-ask rate**: how often the next session asks for something the packet already holds (story S3).
- **A worker brief**, from an orchestrator to an implementer or reviewer, has an objective, an output format, tool guidance and boundaries. The worker returns a result in a fixed shape, so the orchestrator can check it rather than reread a transcript.
- Templates by kind:
  - **Feature:** a story with Given-When-Then scenarios.
  - **Bug:** steps to reproduce, expected versus actual, the root cause, and a regression test.
  - **Tech debt:** where it is, what it costs each time it's touched, and what fixing it costs.
  - **Spike:** time-boxed; its output is a decision.
  - **Audit** (security, debt, refactor or red team): its output is tickets.
- The Definitions of Ready and Done are short checklists in the templates, not program gates.
- **Review**, when a change gets one, is a fresh review ([decision 0013](decisions/0013-a-review-is-a-fresh-review.md)): a new session with no memory of the build, given the card and the change, never the builder's conversation. It judges the result rather than being persuaded by the story of how it was made. It is optional and chosen by risk; I haven't made it mandatory at any level.

## Limits

These rules bind Claude's initiative, never the user. An explicit request from me is done, even with no card or ceremony. Ceremony scales with the work: a typo needs no card.

### Action risk tiers

| Tier | Actions | Who acts |
|---|---|---|
| 1, local and reversible | Edit files in the work branch, run tests, write tickets | Claude, without asking |
| 2, shared but reversible | Commit, push a work branch, open a PR | Claude, and says so |
| 3, outward or irreversible | Merge to the main branch, delete, publish, change settings or permissions | Me only, enforced by git and Claude Code permissions |

Tier 3 is enforced by git branch protection and Claude Code permissions, never by Claude typing an approval phrase. In V2 the agent could type the approval words itself, so the control constrained nobody but me.

I watch how often I approve and how long each approval takes, so prompts don't turn into rubber stamps.

## Storage

Cards are local Markdown files by default, reached through one board interface, so a tracker such as GitHub Issues can be added later as an adapter ([decision 0002](decisions/0002-built-for-one-user-first.md)). Where short-lived records live is decided per project: the kit's `adopt` skill asks the user which records stay private and which are committed.

This repo's own work was tracked on a Markdown board from M1 onward, using the card template and the runbook [from epic to cards](runbooks/splitting-work.md). Planning starts from the [story map](story-map.md). The board, its cards, the card template, the parking lot and the RAID log were working notes, so they aren't in the public repo; where a doc cites a card, such as card C011, its title says what the card covered.

# Runbook: from epic to cards

How a milestone becomes cards that one session can finish. Use it at sprint planning, and whenever a card fails the size test mid-sprint.

## Why the levels exist

A large piece of work handed to one session fails in predictable ways: the context fills before the work is done, the diff grows past what one person can review, and a fresh session can't tell what was finished. Splitting until each piece passes the size test below prevents all three.

| Level | What it is | Where it lives | Detail |
|---|---|---|---|
| Epic | A milestone-sized outcome | [Roadmap](../roadmap.md) | Goal and exit criteria |
| User story | One need of a user, a thin path end to end | [Story map](../story-map.md) | One line |
| Card | One session, one pull request | `board/cards/` | Full: scenarios, spec, test plan |

## Steps

1. **Start from the epic's exit criteria.** List what must be true for the milestone to close.
2. **Find the stories.** For each criterion, find the story-map stories that deliver it. If none does, add a story to the map first, so the map stays the one picture of the journey.
3. **Write the cards.** One card per story to begin with, using the card template. Write the outcome and the scenarios before anything else, because they are what the size test reads.
4. **Apply the size test** to each card. If it fails, split it with one of the patterns below and test the pieces again.
5. **Order by value against cost,** then by dependency. Put a spike first where uncertainty is what makes a card large.
6. **Pull the sprint.** Pull only cards that are ready, toward one sprint goal.

## The size test

A card is small enough when all of these hold:

- **One session.** One orchestrator session can finish it without the context filling. If a card needs more than one handoff to finish, it is too big.
- **One reviewable pull request.** The diff can be reviewed carefully in one sitting. As a guide, a few hundred changed lines; generated or moved code counts less.
- **Checkable by someone else.** Every scenario has an observable result a reviewer can confirm without asking the builder.
- **Self-contained briefs.** Any part the orchestrator hands to a subagent can be briefed from the card alone, with no context from another card.
- **No shared files in flight.** It doesn't edit files another in-progress card edits, so two sessions never collide.
- **Known enough.** Nothing about it needs a decision that hasn't been made. If one does, that decision is a spike first.

## Splitting patterns

Split along a line the user would notice, so each piece still delivers something. Splitting by layer (the schema, then the code, then the docs) leaves pieces that each deliver nothing and can't be tested alone.

| Pattern | Split by | Example |
|---|---|---|
| Workflow steps | Each step of the journey | Labelling: show a trial, then record a label, then resume a session |
| Happy path, then the rest | The main case first, error and edge cases after | Score the clean trial first, then the refused and timed-out ones |
| Rule variations | One business rule per card | One card per S2 sub-check |
| Data variations | One kind of input at a time | Text transcripts first, then ones with images |
| Defer quality | Make it work, then make it fast or pretty | A plain-text report first, a results page later |
| Interface | One entry point at a time | The CLI first, a viewer later |
| Spike | Take the unknown out first | A time-boxed trial of a library before the card that uses it |

## When not to split

- The work is already small: splitting a one-hour card only adds ceremony.
- The pieces can't be tested alone. Then the card is the smallest testable unit, and it stays whole even if it is large; say so on the card.

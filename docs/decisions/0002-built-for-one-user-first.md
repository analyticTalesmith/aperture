# 0002. Build for one user first, with local cards behind a board interface

Status: accepted
Date: 2026-12-08 · Revisit when: a second real user or an external tracker is needed · Confidence: high
Door: two-way

## Decision

I build Aperture for myself, a solo developer, and keep cards as local Markdown files. The skills reach those files through one board interface, so a tracker such as GitHub Issues can replace them later. One real user gives every design question a concrete answer. The cost is that my results show the tool works for one person, not that it generalizes.

## The problem

V2 aimed at solo developers in general, and possibly teams, and grew past what one person could use or maintain. I needed to settle who the rebuild is for and where its cards live.

## What mattered

1. One real user to test each piece against.
2. The smallest scope that still serves large projects.
3. Room to add an external tracker later without a rewrite.
4. Eval fixtures that stay offline and reproducible.

## Options I considered

- **Do nothing:** keep V2's scope. Rejected: it is the scope that made V2 too big to use.
- **Me only, local Markdown behind a board interface.** Chosen. It meets criteria 1, 2 and 4, and the interface meets criterion 3 for the price of one small abstraction.
- **Support any project's workflow, with tracker adapters from the start.** Rejected. It designs for imagined users, which is how V2 grew, and every adapter needs its own fixtures.
- **GitHub Issues as the only card store.** Rejected for now. It is visible to readers of a public repo, but it needs the network, is hard to put in a fixture, and ties the product to one host. It stays the likely first adapter.

Fitting my workflow means fitting my conventions, written once into the standards. I build an adapter only when I need one and an eval shows Claude does as well or better through it.

## Consequences

- Good: every design question has a concrete user to answer it.
- Good: fixtures stay plain files.
- Bad: the results show the tool works for one person, not that it generalizes. The case study says so.
- Bad: the board interface has one implementation until an adapter exists.
- Exit cost: moving to a tracker means writing one adapter and migrating the card files. That is moderately likely (GitHub Issues). The interface costs less now than that switch would cost without it. I accept lock-in to Markdown files, which are easy to leave.

## How I check it

Skills reach the board only through its documented operations (read the board, move a card, write a ticket). Once the board exists (M4), a test checks that nothing writes card files directly.

Change, 2026-12-22: M4 never ran, so that test was never written. The board stays a private working folder, outside the published repo, and nothing in the kit reads it.

## Advice received

None yet.

## Prediction and result

No prediction: this is a scope decision, not a measured one.

## Links

[0001](0001-user-stories-and-the-intervention-ladder.md), [work model](../work-model.md), parking lot.

---
name: board
description: Keeps the board tidy: triages the inbox, reviews the icebox, records rejections with reasons, and recommends the next card by value. Use when the board feels stale or the user asks what's next.
disable-model-invocation: true
---

# Board

## What it's for

At any moment it should be clear what's being built now, what's next, what's wanted later and what was ruled out (standard 7, Every piece of work has one clear place, in [the standards](../../reference/standards.md)). The next step is the most valuable thing that's ready (standard 9, The next step is chosen by value).

**Failure looks like:** an idea lost in a chat; an inbox nobody sorts; "later" items that never come back; a rejected idea proposed again because its reason wasn't kept; a next step picked by ease or novelty while something more valuable waits.

**Success looks like:** every item sits in exactly one place and keeps the requester's words; an iceboxed item names what would bring it forward when something specific would, and its story stays unshaped until it's promoted; each rejection keeps its reason; asked "what next?", you give one recommendation with its trade-off, and the user's choice wins.

## Stages

### 1. Read the state of play

*Goal:* know what the board holds and where it lives, so nothing is judged from memory.
*Thinking:* systems thinking: the board is a picture of commitments, so look for what contradicts itself (the same work in two places, work in progress with no branch, items nobody owns).
*Figure out:* where the board is (the project's tracker or the place the user chose; ask if there's no answer yet) and whether it has gone stale.
*Branches:* an empty or messy inbox goes to stage 2. A board with nothing unsorted skips to stage 3. If the user only asked "what next?", go straight to stage 4.

### 2. Triage the inbox

*Goal:* every unsorted item gets a home or an honest no.
*Thinking:* convergent narrowing, one item at a time: is it a real need, is it already covered, does it conflict with something decided, does it matter now? Keep the requester's words rather than your paraphrase.
*Figure out:* for each item, its destination: icebox (wanted, not yet; with a trigger only if one exists), backlog, a card that needs shaping (see `/aperture:card`), a duplicate to merge, or a rejection. Moves that are plainly the user's call (dropping their idea, promoting it above current work) are proposed, not made.
*Ends when* the inbox holds only what you've shown the user and they haven't answered.

### 3. Check what has come back around

*Goal:* make "later" real by finding iceboxed items that are now worth pulling forward, whether a noted trigger has fired or priorities have moved.
*Thinking:* inversion and second-order effects: what has changed since the item was frozen that makes it urgent, cheaper or obsolete? An iceboxed item is still wanted; if one no longer seems wanted, propose rejecting it rather than leaving it to linger.
*Figure out:* which items to move forward, which to leave, which to reject. Record each rejection with its reason, and what new evidence would reopen it, so it isn't proposed again.

### 4. Recommend the next card

*Goal:* the most valuable ready thing, chosen by value rather than ease.
*Thinking:* divergent, then convergent: list the candidates, then weigh business value, user value and tech debt paid down. Cost only breaks ties. Uncertainty is spiked (see `/aperture:spike`), not ranked down. A boundary many things depend on goes early; security basics and data safety are never deferred.
*Figure out:* whether the leading candidate is ready (standard 8) or needs shaping first; what choosing it defers; whether the user has already stated a priority, which wins.
*Ends with* one recommendation and its trade-off, plus one alternative at most.

## Defaults when the project has none

Use standard 7's board: Inbox, Icebox, Product backlog, Sprint backlog, In progress, Review, Done, with rejected work archived with its reason rather than left on the board. An iceboxed item names what would bring it forward when something specific would. Offer these as a starting point and recommend improvements with reasons; don't impose them.

## Precedence

The project's own standards and practices win over anything here, including its own board, columns and tracker. A project may add its own prescriptive rules to this runbook; once told, follow them.

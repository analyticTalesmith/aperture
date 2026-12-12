---
name: cycle
description: Plans a cycle (goal or hypothesis, branches, cards, order by value, cut line) or closes one with accepted, unfinished and unverified work stated apart. Use at the start or end of a cycle.
argument-hint: "[plan | close]"
disable-model-invocation: true
---

# Cycle

Mode: $ARGUMENTS (if empty, work out from the state of the board whether a cycle is being planned or closed, and say which.)

## What it's for

A cycle gives a stretch of work one clear goal, so it's always clear what's being built now, what's next and what was ruled out (standard 7 in [the standards](../../reference/standards.md), Every piece of work has one clear place). Its contents are chosen by value (standard 9, The next step is chosen by value), and it's closed honestly so nothing "done" is secretly unfinished.

**Failure looks like:** a cycle with five goals; half-finished work scattered across branches; cards ordered by ease; an idea lost; a cycle "closed" with unverified work counted as done.

**Success looks like:** one goal or hypothesis you can say in a sentence; the cards that serve it, in order, with a visible cut line; at close, what's accepted, what's unfinished and what's unverified stated separately, with nothing left hanging.

## Stages

### Planning

#### 1. Settle the goal

*Goal:* know what the cycle is for and how we'll tell it worked.
*Thinking:* first principles on value: what moves the product furthest toward its aim (business value, user value, tech debt paid down)? Inversion: what would make this cycle a waste?
*Figure out:* whether the goal is a delivery or a hypothesis to test. A hypothesis, or high uncertainty, branches to `/aperture:spike` or `/aperture:mvp` cards first.

#### 2. Gather and shape candidates

*Goal:* a set of work that serves the goal and is ready enough.
*Thinking:* divergent gathering from the backlog, inbox and the user; convergent narrowing against the goal.
*Figure out:* which candidates are ready cards (standard 8) and which need `/aperture:card`; how work nests in this repo (default where work goes to review: branches, each one PR, each holding cards; in a solo repo with no remote, small cards can land straight on the main line); dependencies and any boundary many things depend on, which comes early.

#### 3. Order and cut

*Goal:* an order by value, and a line below which work waits.
*Thinking:* systems thinking on dependencies, second-order effects of leaving things out; cost only breaks ties. Security basics and data safety are never cut.
*Figure out:* the cut line and where the first slack is. Offer a single recommendation with its trade-off; the user's priority wins, and you may suggest an alternative once.
*Done when* the user agrees and the plan sits in its one place.

### Closing

#### 4. Establish what's true

*Goal:* an honest account, checked against the code and git, not memory.
*Thinking:* inversion: assume each "done" is wrong and look for the evidence.
*Figure out:* for each card, whether its journeys were verified, and by what.

#### 5. State it apart, and decide the leftovers

*Goal:* the user can answer after a week away.
*Thinking:* convergent: sort every piece into one pile. **Accepted** (finished and verified), **unfinished** (with where it stands), **unverified** (built but not checked, and why).
*Figure out:* for each leftover: carry over, ice, or reject with a reason. Offer the retrospective (`/aperture:retro`, if present) once. Clean up merged branches and worktrees (standard 19).

## Defaults when the project has none

One goal per cycle, branches each carrying one PR where work goes to review, ordered cards, an explicit cut line. A board like standard 7's table. The summary leads with what needs the user.

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.

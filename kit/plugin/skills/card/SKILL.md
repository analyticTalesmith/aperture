---
name: card
description: Turns a request into a ready card a fresh session could build. Use when asked to shape or plan work, or when a request is vague, large or touches shared design and isn't ready to build.
argument-hint: "[the request]"
disable-model-invocation: true
---

# Card

Shape: $ARGUMENTS

## What it's for

A card is ready when a fresh session could build it from the card and the docs alone (standard 8 in [the standards](../../reference/standards.md), A card is ready when a fresh session could build it). The work also has to be understood first (standard 4, Understand before acting), with words that keep their meaning (standard 3) and care matched to risk (standard 17).

**Failure looks like:** building the wrong thing well; a card that needs the original conversation; criteria that can be met without the user being able to do the thing; a card too big to finish in one go; a wall of questions the docs already answer.

**Success looks like:** you could bet $100 that you understand the work; the card's criteria are what a user can do end to end; risk, write scope and what's open are clear; anything unchecked is marked unverified. A trivial change (a header) needs none of this: say so and carry on.

## Stages

### 1. Understand the need

*Goal:* know what the user is trying to do, for whom, and why now.
*Thinking:* first principles: strip the request to the outcome behind it. Check the docs and code before asking, then read back what you heard in the project's terms and how it relates to what's decided.
*Figure out:* whether the need is vague or clear. Loose words, including speech-to-text mangling, are mapped to the glossary; a genuinely new or ambiguous term is asked about once and recorded.
*Branches:* **vague** goes to stage 2. **Clear** goes to stage 3. If a past decision conflicts, raise it before going further.

### 2. Clarify a vague need

*Goal:* turn a feeling or a solution-shaped request into a need.
*Thinking:* divergent, then convergent. Lay out the plausible readings, including that the stated solution isn't the problem (standard 15), then narrow with the user.
*Figure out:* the smallest set of questions whose answers change the work, each with your recommendation. Low-risk, reversible unknowns proceed on a logged default.
*Ends when* a reading is confirmed; back to stage 1's read-back.

### 3. Understand the blast radius

*Goal:* know what this touches, what depends on it, and how hard it is to undo.
*Thinking:* systems thinking and second-order effects; inversion (how would this go wrong?).
*Figure out:* the risk tier (standard 17), and whether design comes before test planning.
*Branches:* **low risk, local** goes straight to stage 5. **Shared code, a public interface, stored data, security or anything hard to reverse** goes to stage 4 first; a one-way door is the user's decision (standard 6).

### 4. Settle the design that the tests depend on

*Goal:* decide just enough design that the test plan will be right, and no more.
*Thinking:* convergent narrowing between real alternatives, argued at their strongest, including doing nothing. Decide at about 70% of the information, and note what would reverse it.
*Figure out:* the boundary or shape being decided and its record; whether uncertainty is high enough that a spike should come first (see `/aperture:spike`).

### 5. Write the card

*Goal:* a card that stands alone.
*Thinking:* work backwards from what a user must be able to do. Split by verifiable outcome, not by layer; if it won't finish in one go, split it.
*Figure out:* the story it serves; the criteria as user journeys; what kind of work this is and what would prove it good: for code with behavior, a test plan at the cheapest level that catches breakage; for judgment work (content, prompts, knowledge, copy, design guidance), a definition of good to review against (a short rubric, strong examples and a counter-example, a reviewer's questions), not invented tests; dependencies; the write scope (where the change goes) and what's out of scope; open questions and who answers them; anything that's an implied part of the work, which you name.
*Done when* a fresh session needs nothing else, and the user has seen the card.

## Defaults when the project has none

Card contents follow standard 8's default list. Keep it in the project's tracker or where the user chose for records; ask if there's no answer yet. Criteria are journeys; the test plan defaults to standard 16's red-green tests for promised logic, and judgment work gets a definition of good and review instead (the kind of work, in the standards' governing principle).

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.

---
name: decision
description: Record a decision the user has made about a hard-to-undo choice (data shape, public interface, security boundary, migration, dependency). Use when one comes up or the user settles a design choice.
argument-hint: "[the decision, if known]"
---

# Decision

## What it's for

A decision is made when it needs to be, as carefully as it is costly to undo, and it stays findable (standard 6, [the standards](../../reference/standards.md): "Decisions are timed by the door and recorded by their weight"). It also serves standard 2, "Every fact has one home, and its status is clear".

Failure looks like a data shape or public interface chosen in passing and built on before anyone noticed, a recorded decision broken silently and coming back as a bug, the same question argued three times, a deferred choice with nothing to bring it back, or Claude presenting its own guess as the user's decision. Success looks like the hard choices made deliberately with the user's say, recorded with their options, reason and what would reverse them, and cheap local choices made quickly.

This runbook applies when a one-way door appears: a data shape, a public interface, a security boundary, a migration, a dependency that's costly to leave. It also applies when the user settles any choice a future reader would ask "why is it like this?" about. An architectural style or deployment shape is one, chosen by need with no default, and modular inside either way (standard 14, Architecture that can change). So are visual and UI design choices that constrain every later screen: the design system's foundations, the navigation model, a component library, the accessibility target, the brand direction. Record the goal served, directions turned down and why, the honest kind of reason (requirement, evidence, constraint, taste) and the evidence (standard 6). A design tool's or the user's own way of recording them takes precedence.

## Stages

**1. Is there a door here, and which kind?**
Goal: decide how much care this choice deserves. Use second-order thinking: what gets built on top of this, and what does leaving it later cost? A two-way door (cheap to undo) is decided quickly, by you if the user hasn't chosen, and mentioned to the user in one line. A one-way door is decided deliberately, with the user's say. If it's two-way, skip to stage 4 with a short record, or none if the code already explains it.

**2. What's already decided?**
Goal: avoid contradicting or repeating a recorded decision. Read the project's existing records (a decisions folder such as `docs/decisions/` or `docs/adr/`, a decisions section the README points to, or any other records the docs index names, whoever wrote them, design records included) and the code the choice touches. A change that makes no design choice, such as a typo or a bug fix inside existing behavior, needs no search. If a recorded decision conflicts with the request, don't build it as asked without saying so: either stop, name the decision and the conflict, and ask whether to break it (a yes leads to a supersession in stage 5), or do the task the way the decision allows and say plainly what you did instead and why. If nothing conflicts, continue.

**3. What are the real options, and who chooses?**
Goal: lay out options argued at their strongest, including doing nothing, and what each costs to undo. Use divergent thinking to find options, then convergent narrowing against what matters in this project. Inversion helps: what would make each option a mistake? Settle how far to take it by the 70% rule: decide on about 70% of the information you'd like, and write down what would change the answer.

Branch on who has decided. If the user has chosen, go to stage 4. If not, present the options with one recommendation and its trade-off, and stop. Record only a choice the user has made; never record your own guess as their decision.

**4. Record it.**
Goal: a reader a year from now can see the door, the options, the reason and the exit. Ask where records live if the project and the user haven't said (standard 1); follow the project's existing layout and format, or the template in [which document, when](../../reference/documents.md) if it has none. Record: the door, the options including doing nothing, the reason, what it costs, what would reverse it, and a trigger to revisit if the choice was deferred. Add it to the project's index of records. The record is done when a reader needs nothing else to understand the choice.

**5. Does it replace an earlier decision?**
Goal: the old decision never looks current. A changed decision supersedes the old one visibly: the new record names the old, and the old one's status says it's superseded. Leave the old reasoning intact. If other docs state the old choice, use the `docs` skill to update them, so one fact has one home.

## Defaults when the project has none

Use this record shape, as short as the door allows (two-way: a few lines; one-way: the full form).

```markdown
# NNNN. <the decision, as a short phrase>

Status: proposed | accepted | superseded by NNNN
Date: YYYY-MM-DD · Revisit when: <date or trigger> · Confidence: high | medium | low
Door: one-way | two-way

## Decision
Two or three plain sentences: what was decided, why, and what it costs.

## The problem
The facts and forces that made a decision necessary.

## What mattered
The criteria, ranked where they conflict.

## Options considered
"Do nothing" plus at least one other. Each: main pro, main con, why taken or not.

## Consequences
Good, bad (never empty), and the exit cost.

## How we check it
The test, check or metric that shows it still holds.
```

Number records in sequence, keep an index, and never edit an accepted record's decision; supersede it.

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook (for example, a required record template or review step); follow them.

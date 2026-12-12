---
name: decision
description: Write an architecture decision record for a significant or hard-to-reverse choice (a dependency, data model, interface, deployment or process). Use when the user asks to decide, compare options, or record why something is the way it is.
argument-hint: "[the decision to record]"
---

Record a decision about: $ARGUMENTS

Write one when a choice is hard to reverse, affects more than one module, or a future reader would ask "why is it like this?". Don't write one for routine choices that the code already explains.

1. Find the project's records folder (usually `docs/decisions/`) and the next number. If there's none, create `docs/decisions/` with a README index.
2. Gather the facts: read the relevant code and docs. Write at least two real options, including "do nothing".
3. If the user hasn't chosen yet, present the options with a recommendation and stop. Record only a decision the user has made.
4. Write `NNNN-<short-phrase>.md`:

```markdown
# NNNN. <the decision, as a short phrase>

Status: proposed | accepted
Date: YYYY-MM-DD · Revisit when: <date or trigger> · Confidence: high | medium | low
Door: one-way | two-way

## Decision
Two or three plain sentences in first person: what I decided, why, and what it costs.

## The problem
The facts and forces that made a decision necessary, without arguing for an answer.

## What mattered
The criteria, ranked when they conflict.

## Options I considered
"Do nothing" plus at least one other. For each: main pro, main con, and why taken or not.

## Consequences
- Good: ...
- Bad: ... (never empty)
- Exit cost: what switching away would take, and whether the lock-in is accepted.

## How I check it
The test, CI check or metric that shows the decision still holds.

## Prediction and result
Prediction: what I expect to happen, written now.
Result: added later, with evidence.
```

5. Add a row to the index. An accepted record's Decision section is never edited; a changed decision gets a new record that supersedes it, and the old one's status says so.

A two-way door (cheap to reverse) gets a short record. A one-way door gets the full trade-off analysis, because walking back through it is expensive.

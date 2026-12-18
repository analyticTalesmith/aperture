---
name: debug
description: Finds and fixes a bug at its root cause. Use on a bug report, failing test or wrong behavior whose cause isn't already known: reproduce, capture it in a failing test, fix the cause, not the symptom.
argument-hint: "[symptom]"
disable-model-invocation: true
---

# Debug

Symptom: $ARGUMENTS

## What it's for

Fix causes, not symptoms (standard 15 in [the standards](../../reference/standards.md), Find the problem before the solution). A workaround is evidence the design is wrong somewhere, and workarounds pile up into the tangle that makes the next task hard. The failing test serves standard 16 (Tests give confidence at a reasonable cost).

**Failure looks like:** a patch that makes the symptom go away (a special case for the failing input, a null guard, a catch-all, a retry); the same fix attempted five ways; a bug "fixed" that nobody could reproduce; a test forced green.

**Success looks like:** the failure happens on demand; a test captures it and fails for the right reason; the fix changes the code that was actually wrong; the test now passes along with the rest of the suite; the user can read the cause in a sentence or two.

## Stages

### 1. Reproduce

*Goal:* make the failure happen on demand, as small as possible.
*Thinking:* first principles: what must be true for this to happen? Shrink the input and environment until the failure is the only thing left. If it used to work, history can narrow where it broke.
*Figure out:* a minimal, reliable reproduction, or an honest "can't reproduce", with what you tried.
*Branches:* **reproduced** goes to stage 2. **Not reproduced:** say so and don't guess at a fix; ask for what's missing (data, version, steps), or add temporary observation. **Live production emergency:** stop the harm first, ticket the real fix at once, then return here.

### 2. Capture it in a failing test

*Goal:* a test that proves the bug exists and will catch its return.
*Thinking:* choose the cheapest level that can still catch the break (standard 16); the best level is often higher than the line that failed. For a bug that escaped to users, that is the cheapest gate that could have caught it (standard 17).
*Figure out:* the test fails, and for the same reason as the bug report, not a different one. Match the project's test style.

### 3. Find the root cause

*Goal:* reach the code whose behavior is wrong, not the line where the error surfaced.
*Thinking:* systems thinking and inversion. Hold one hypothesis at a time and test it; keep asking why; zoom out to ask whether the design makes this mistake easy. Check recorded decisions: was this behavior chosen?
*Figure out:* the cause, with evidence for it. If you're producing more workarounds than solutions, or repeating moves that close nothing, stop and ask (standard 12).
*Branches:* if the cause is a design flaw or a recorded decision, that's the user's call (standard 6): present options with a recommendation. If it's a one-way door (data, public interface), don't fix it in passing.

### 4. Fix the cause

*Goal:* change what is wrong, as little as it takes.
*Thinking:* second-order effects: who depends on the wrong behavior? Data shapes and public interfaces change by adding beside the old.
*Figure out:* the root-cause fix. When the bug hides in a function doing several kinds of job (fetching, storing and transforming at once), splitting it is part of fixing the cause (standard 14). A symptom patch is used only if the user agrees it's right, and the report says so. Look for the same mistake elsewhere: fix what the task covers, and ticket or mention the rest in a line (standard 11).

### 5. Verify and report

*Goal:* know the bug is gone and nothing else broke.
*Thinking:* inversion: would the test pass if the fix were wrong?
*Figure out:* the new test passes, the related tests and then the suite the fix's reach calls for pass, temporary logging is removed, and no test was weakened. Report the cause, the fix, the guarding test and anything you couldn't confirm.

## Defaults when the project has none

Red-green: the failing test comes first and stays as a living regression test unless it duplicates one already there. Bugs found on the way get their own commits.

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.

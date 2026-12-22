---
name: audit-code
description: Deep audit of existing code for technical debt, correctness and maintainability (separation of concerns, coupling, configuration, comments, framework misuse, security, performance, tests). Use when the user asks for a debt, hygiene or code-quality audit of a repo, module or range of commits.
argument-hint: "[scope: repo, path or commit range]"
disable-model-invocation: true
---

# Audit code

Scope: $ARGUMENTS

## What it's for

Find the debt and defects already in the code, not only what a new change adds, so it can be paid down on purpose (standard 15, Find the problem before the solution, and the "quality compounds" principle in [the standards](../../reference/standards.md)). Later sessions copy what they find, so debt left in place spreads.

**Failure looks like:** a wall of style nits; findings with no fix; a model "finding" what a linter would have caught for free; a guess about a framework stated as fact; code changed during the audit; every finding marked urgent.

**Success looks like:** findings that each cost something real, with evidence, a way forward and an honest severity, ranked so the first few are worth doing first; free checks run before any model review; nothing changed without the user's say.

## Stages

### 1. Scope and baseline

*Goal:* know what's audited and against what.
*Figure out:* the scope (whole repo, a path, or commits since a ref; default to the whole repo for a small one, and ask for a large one); the stack and frameworks; the project's own standards, linters and recorded decisions, which win over the lens defaults; what's generated or vendored, which is out of scope.

### 2. Free checks first

*Goal:* let tools settle what tools can ([cheap checks](../../reference/checks.md)).
*Figure out:* run what the project already has: type checker, linters, tests, dependency audit, secret scan. Note rules that are disabled, and checks the stack offers that aren't set up. Don't install tools without asking. If a tool is blocked or missing, say so and carry on.

### 3. Review through the lenses

*Goal:* find what tools can't judge.
*Thinking:* walk lenses 1 to 20 in [the audit lenses](../../reference/lenses.md), each scaled to the code: a pure-logic library needs no observability pass. For framework idioms (lens 8), read the framework's current official docs for the version in use before calling anything misuse.
*Branches:* **small scope:** do it here. **Large scope:** split by module and send independent modules to parallel subagents on the smallest model that can do it (mechanical searches: the smallest; design judgment: the middle tier), each given the lens sheet, its paths and the report shape below. Check a sample of their findings against the code before believing them.

### 4. Rank and shape the findings

*Goal:* a list the user can act on in order.
*Thinking:* severity is what it costs if left: a bug or leak, a slowdown, a change made harder, a reader misled. Debt in code that changes often costs on every change, so where the history shows churn (`git log`), rank it higher. Group repeats of one problem into one finding with every location.
*Figure out:* for each finding: the lens, where (file and line), the evidence, why it matters, and a way forward (a fix, a refactor, or a redesign with its trade-off), plus its place on the debt quadrant (deliberate or inadvertent, prudent or reckless) where that helps decide.

### 5. Report and capture

*Goal:* nothing found is lost, and nothing changes without the user.
*Figure out:* a report that leads with the top findings, then the full list by severity, then what wasn't checked and why. Offer to capture findings for triage in the project's inbox or tracker, one item per finding or group (standard 7). Change no code in the audit. When the user picks fixes, each is its own card: refactors keep behavior the same, and where tests are thin, characterization tests pin current behavior first (standard 16).

## Defaults when the project has none

The report goes in the reply, and as a file only if the user wants it kept (an audit report is ephemeral; the fixes and any decisions it prompts are what last). Severity levels: high (a bug, leak or data risk), medium (makes changes slow or risky), low (a reader slowed down).

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.

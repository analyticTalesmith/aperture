---
name: audit-architecture
description: Recover how a repo is designed and why: its architectural style, the design patterns in use, the decisions behind them and how they changed over time, so the user can take ownership. Use when the user asks to understand, own, onboard to, or document the architecture and design decisions of a repo.
argument-hint: "[scope: repo or path]"
disable-model-invocation: true
---

# Audit architecture

Scope: $ARGUMENTS

## What it's for

Let the user own the repo: know its structure, the patterns it uses, why each was chosen and how that changed, well enough to defend or change any of it (standard 6, Decisions are timed by the door and recorded by their weight, and standard 2, Every fact has one home, in [the standards](../../reference/standards.md)). Code written across many sessions or by many hands carries decisions nobody wrote down; unrecorded, they get broken or argued again.

**Failure looks like:** a guessed reason presented as the user's decision; a tour of files instead of a design; a pattern named wrongly; history ignored, so nobody knows when or why a choice arrived; decision records written without the user seeing them.

**Success looks like:** an overview a newcomer could use; every pattern named by its standard name with where it appears and when it arrived; every reason sourced or marked inferred with a confidence; drift from recorded decisions found; open questions put to the user.

## Stages

### 1. Scope and what's recorded

*Goal:* start from what the project already says about itself.
*Figure out:* the scope; the README, docs index, decision records and any architecture docs; the stack. What's recorded is a claim to check against the code, not proof.

### 2. Recover the structure

*Goal:* see the design as it is, not as documented.
*Thinking:* read entry points, then the import graph, then each module's public interface. Name the architectural style or styles by their standard names (lens 21 in [the audit lenses](../../reference/lenses.md)); a repo can mix them.
*Figure out:* modules and their responsibilities, data ownership, which way dependencies point, external systems, and a C4 context and container view as text diagrams.

### 3. Inventory the patterns

*Goal:* every design pattern in use, by its standard name.
*Figure out:* the pattern inventory in the lens sheet: for each pattern, where it appears, and whether the code follows it consistently or only in places.

### 4. Recover the history

*Goal:* when each choice arrived and changed, and the reason where one exists.
*Thinking:* behavioral code analysis from `git log`: when a pattern's files first appeared and when they changed; hotspots (files changed often that are also complex); change coupling (files that always change together with no import linking them); who or which sessions wrote each part. Read the commit messages, pull requests and records around each arrival for the reason.
*Figure out:* a timeline of design changes. Each reason is **sourced** (with its commit, PR or record) or **inferred** (with a confidence: high, medium or low, and the evidence). Never present an inferred reason as the user's decision.
*Branches:* **large history:** send independent modules or periods to parallel subagents on the smallest model that can do it, then check a sample against the history yourself.

### 5. Find drift and gaps

*Goal:* where the code and its records disagree.
*Figure out:* records the code no longer follows (architecture erosion); patterns with no record; parts only one author touched (lens 27); anything the docs call built that isn't.

### 6. Report and record with the user

*Goal:* the user owns the result.
*Figure out:* a report that leads with the overview, then the patterns, the timeline, drift, and open questions for the user. Offer to backfill decision records for the significant choices, through the `decision` skill, each marked "reconstructed" with its sources and confidence; write only the ones the user confirms, and put their answer to each open question in the record. Offer to put the overview and diagrams into the project's living docs (`docs` skill). Change no code.

## Defaults when the project has none

Backfilled records go where the project keeps decisions, numbered after the existing ones, with status "accepted (reconstructed)" once the user confirms and "proposed" until then. The report itself is ephemeral.

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook; once told, follow them.

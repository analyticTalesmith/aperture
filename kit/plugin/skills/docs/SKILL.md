---
name: docs
description: Keep the project's living docs true and findable. Use when a change makes docs stale, a doc trigger is hit (first stored data, public endpoint, states, connected parts), or close asks.
disable-model-invocation: true
---

# Docs

## What it's for

The project's docs make the next task easy (standard 5, [the standards](../../reference/standards.md): "The project's docs make the next task easy"), and each fact lives in one place with its status visible (standard 2, "Every fact has one home, and its status is clear").

Failure looks like docs written for show and never read, docs describing last month's system, one huge file nobody can navigate, a planned feature read as built, or a threat model missing the day the app takes payments. Success looks like each doc answering a question someone really has, docs appearing when the project first needs them, docs changed in the same change as what they describe, stale ones flagged, and an existing project's docs respected and still authoritative.

Claude may invoke this on its own when a change alters behavior a doc describes, when a trigger below is hit, or when `close` calls for it.

## Stages

**1. What did this change make true, and where is that written?**
Goal: find every doc the change touches, not only the obvious one. Think in systems: a changed behavior can show up in a guide, a diagram, a contract, the glossary and a decision record. Search for the facts, not the file names. If nothing documented is affected and no trigger fired, stop; the work is done.

**2. Has the project reached something it now needs a doc for?**
Goal: write a doc when the project first needs it, not before. The triggers are: first stored data, first public endpoint, first behavior with states, first parts that must work together. Think about second-order effects: what does a new data store imply for sensitivity, backup and retention? What does a new endpoint imply for who can call it? Each trigger suggests a kind of doc ([which document, when](../../reference/documents.md) maps moments to documents, living or ephemeral), but whether it earns its place depends on whether someone will actually ask the question it answers. Where it doesn't yet, note the trigger and move on. Where it does, write it small, and ask the user where it lives if no layout exists (standard 1).

**3. Are the existing docs still true, and is each fact in one place?**
Goal: no doc passes stale state off as current. Compare what docs claim with the code and the records. Where they disagree, decide by authority, not date: the user's decisions, then guardrails, then living docs, then working notes. Fix what the change settled; flag what you can't settle, with the evidence, instead of picking a source quietly. If a fact lives in two places, keep one and point the other to it. A spike's or prototype's findings stay with that work until a decision settles them; don't promote them early. Ephemeral docs whose work has ended are promoted or left to expire (habit 3 in [which document, when](../../reference/documents.md)).

**4. Can a reader find and use it?**
Goal: the indexes show what exists, where, and in what state (planned, partly built, built; current or superseded). Update them in the same change. If a file has grown too large to hand a subagent just the part it needs, propose splitting it. Terms used in docs must match the glossary (standard 3); a new or ambiguous term is asked about once, then recorded.

Stop when the docs describing this change are true, the indexes are current, and anything unresolved is flagged for the user.

## Defaults when the project has none

As the project grows into them, and in whatever notation and layout the project prefers:
- vision (who it's for, a day of use) and story map, with the views, objects and flows each story needs; glossary; decision records (see `decision`);
- assumptions, risks and open questions; a never-list and a deferred list;
- context, container and component diagrams (C4), and state-machine and sequence diagrams (UML, the Unified Modeling Language), drawn as text;
- contracts at module boundaries and quality-attribute scenarios;
- a threat model and a list of data fields with their sensitivity;
- a test strategy.

Keep an index of docs with one line and a status each. [Which document, when](../../reference/documents.md) has a decision record template and diagram rules for projects with none.

## Precedence

The project's own standards and practices win over anything here, including its doc layout and what it already documents. A project may add its own prescriptive rules to this runbook (such as required doc sections); follow them.

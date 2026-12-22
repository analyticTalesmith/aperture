---
name: retro
description: End-of-cycle retrospective: what was missing, whether the workflow helped, improvements for the user's approval, each kept in the cheapest form that enforces it. Use when a cycle ends.
disable-model-invocation: true
argument-hint: "[the cycle or period to look back on]"
---

# Retro

## What it's for

The system learns (standard 23, [the standards](../../reference/standards.md): "The system learns"). Alignment compounds, so over time Claude needs to ask less. It also leans on standard 2 ("Every fact has one home, and its status is clear"), since each lesson needs one home.

Failure looks like the same misunderstanding in every cycle, a workaround for a rule that's simply wrong, or lessons written as long prose nobody reads and no check enforces. Success looks like a few well-chosen improvements, approved by the user, each kept in the cheapest form that holds, and fewer repeated questions next cycle.

This is optional and short. If the cycle was uneventful, say so and stop.

## Stages

**1. What actually happened?**
Goal: ground the look back in evidence, not impressions. Read the records for the period: cards, decisions, handoffs, reviews, commits, the correction notes in the inbox or memory, and anything else the user corrected. Collect friction, not blame: things the user had to repeat, surprises in a PR, rework, a stall, a question that the docs should have answered. The user's own account matters most; ask what stood out to them, and what Claude should have known.

**2. What was missing, and did the workflow help?**
Goal: separate causes from symptoms (standard 15). Use first-principles and systems thinking: for each piece of friction, what knowledge, check or habit would have prevented it? Judge the working practices themselves with the same honesty: which skills or instructions earned their place, which were ignored, which added ceremony for no gain. A rule that's wrong, or that Claude works around, is a finding. A lesson that recurs across cycles weighs more than a one-off. For each lesson, name its scope: this project only, or the user's own setup for every project (a general habit, such as overusing an effect hook in React). If a pattern isn't clear, say so rather than inventing one.

**3. What should change, and in what form?**
Goal: each lesson kept in the cheapest form that actually enforces it. Walk the mechanism ladder upward and stop at the first rung that holds:
1. something structural (the architecture, a type, a lint rule, a test);
2. a script;
3. an instruction, in the always-loaded core or a project doc;
4. a skill or workflow;
5. an agent workflow with gates.

A rule kept as prose can be forgotten; a check holds every time. Each step up must be earned by the one below falling short. Keep the always-loaded instructions small: add a line only if its failure is costly, recurs, and no check can catch it. Retire things the model no longer needs. Also consider changes to the project itself (a doc, a glossary term, a decision to record) and where each belongs, so every fact keeps one home.

**4. What does the user approve?**
Goal: the user decides what changes. Propose a short list: for each, the evidence, the proposed form and why that rung, and the cost. Give a recommendation, and let the user accept, change or reject each. Never alter instructions, settings or checks on your own. Make approved changes, record the lesson where it now lives, and note rejected ideas with their reason so they aren't raised again.

Stop when the approved changes are made and the user has what they need to see next cycle's difference.

## Defaults when the project has none

Do it once at the end of each cycle, in about a page: what went well, what was missing, what to change, and the approved actions. Keep it with the project's other records, where the user chooses; ask if unknown.

## Precedence

The project's own standards and practices win over anything here. A project may add its own prescriptive rules to this runbook (for example, a required retro format or attendees); follow them.

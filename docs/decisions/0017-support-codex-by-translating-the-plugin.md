# 0017. Support Codex by translating the Claude plugin at install time

Status: accepted
Date: 2026-12-12 · Revisit when: Codex and Claude Code share a plugin format, or the translation needs hand edits to work · Confidence: medium
Door: two-way

*Reconstructed on 2026-12-22 from the code, its history and the Codex README. The reasons are sourced from that README; the options weighed are my reconstruction.*

## Decision
The kit is written once, as the Claude Code plugin. An installer translates it into the files OpenAI's Codex reads (a marked block in `AGENTS.md`, skills under `.agents/skills/`, the reviewer and rules) when it's installed, so one kit change reaches both tools. The cost is that nothing about the kit is measured on Codex: every eval ran on Claude Code.

## The problem
I wanted the same working habits in Codex as in Claude Code, without keeping two hand-written kits in step.

## What mattered
1. One source of truth: a change to the kit reaches both tools.
2. The installer touches only what it owns, and writes nothing until asked.
3. Honest scope: what's measured on Claude Code isn't claimed for Codex.

## Options I considered
- **Do nothing (Claude Code only):** no extra code, but no kit in Codex.
- **A second, hand-written Codex kit:** fits Codex exactly, but two copies drift.
- **Translate at install time (chosen):** a pure adapter plus a small installer; the Codex core has its own size budget, which the Claude core must also fit.

## Consequences
- Good: I used the kit in Codex with one install command, and it worked.
- Bad: the Codex core must stay under 12,000 characters, so every Claude core edit has to fit that budget too.
- Bad: Codex can't carry everything: the review-after-edit hook has no Codex form, so the Codex kit is behind the Claude one.
- Bad: I no longer have a Codex subscription, so it isn't re-checked as the kit changes; it's kept, not maintained.
- Exit cost: low. Delete `kit/codex/` and its test.

## How I check it
`test/kit-codex.test.ts` checks the translation: every skill is carried, the model tiers are named in Codex terms, and the core fits its budget.

## Advice received
None recorded.

## Prediction and result
Prediction: none was written; this record is reconstructed after the fact.
Result: smoke-tested in three Codex sessions when it was built, and used by me since; not measured by any eval.

## Links
[Codex README](../../kit/codex/README.md), [0016](0016-ship-the-kit-as-a-claude-code-plugin.md).

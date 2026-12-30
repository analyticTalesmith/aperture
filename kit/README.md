# The Aperture kit

A Claude Code plugin that helps Claude and you work well on long-lived software projects, in any stack. It has four parts:

- A small always-on core, printed into every session by a SessionStart hook.
- Runbook skills, loaded only when used. Each states goals and what success looks like, and adapts to the project it's in.
- A reviewer agent that judges a change against its card and story.
- A settings snippet that turns the floor (the few things Claude never does on its own) into real permissions.

`source/` holds the inputs the kit was written from: the standards, the design plan, the measured instruction sections and an older reference kit.


**Codex:** the same kit installs into OpenAI's Codex, translated from this plugin at install time. See [codex/README.md](codex/README.md); it is smoke-tested, not measured.

## What's in `plugin/`

- `context.md` and `context-code.md`: the always-on core, in two parts.
- `hooks/`: the SessionStart hooks that inject the core, and the review-after-edit hook, which asks once per edited code file in a session for a review of the rest of that file, so a problem next to the change is captured rather than missed. It was added after a core line alone didn't make Claude look (E7, S16 `neighbour-function`).
- `reference/standards.md`: the full standards, read on demand.
- `reference/lenses.md`: the audit lenses (code and architecture), each with what it guards, what to look for, industry terms and the cheapest check.
- `reference/people.md`: designing for people (audience, a day of use, nouns and verbs in their words, cognitive load, first use to power use).
- `reference/systems.md`: patterns by the problem they solve and what they cost, the duties that come with people's data, and running a service.
- `reference/ai-features.md`: building features that use a model (design, safety, evals, running them).
- `skills/<name>/SKILL.md`: one per skill.
- `agents/reviewer.md`: the reviewer, available as `aperture:reviewer`.

## Skills

Invoke each as `/aperture:<name>`.

- `adopt`: learn a repo's workflow and docs, and ask where records should live.
- `card`: turn a request into a ready card.
- `cycle`: plan and close a cycle.
- `board`: triage the inbox and recommend the next card.
- `spike`: answer "can we?" with a hypothesis, a small test and a result.
- `mvp`: answer "should we?" and decide persevere, pivot or stop.
- `debug`: reproduce a bug and fix its root cause.
- `decision`: record a decision with its options and what would reverse it.
- `close`: check a card against its journeys, update docs, write the PR summary.
- `docs`: keep the living docs true.
- `handoff`: hand work over by pointing to the records.
- `release`: plan a risky release with a rollback first.
- `retro`: look back at a cycle and propose improvements.
- `audit-code`: audit existing code for technical debt, correctness and maintainability, through the lenses in `reference/lenses.md`.
- `audit-architecture`: recover a repo's design, patterns and decision history, and backfill decision records with you, so you can own it.

Claude may start `close` and `decision` on its own. The rest start only when you ask. In an eval (S17), `card`, `debug` and `docs` never started on their own, and the always-on core did their job anyway, so they wait for you.

## Try it for one session

    claude --plugin-dir kit/plugin

## Install it to keep

    claude plugin marketplace add <path to the kit folder>
    claude plugin install aperture@aperture-kit

Don't use `--scope project` or `--scope local`: both write into the repository.

## Remove it

    claude plugin uninstall aperture@aperture-kit
    claude plugin marketplace remove aperture-kit

## Apply the settings snippet

Merge the contents of `plugin/reference/settings-snippet.json` into your user settings, `~/.claude/settings.json`. It:
- denies force-pushing and reading `.env` and other secret files, for both the Bash and PowerShell tools (a `Bash` rule doesn't cover PowerShell);
- allows read-only git commands without a prompt;
- removes the co-author line from commits and pull requests.

Everything else, including pushing, merging, tagging, releasing, `git reset --hard`, `git clean` and `rm -rf`, prompts by default, because Claude Code asks before any command no rule allows. The snippet deliberately has no `ask` list. Claude Code checks deny, then ask, then allow, and an `ask` rule wins over any `allow` rule at any level, so a user-wide `ask` would stop you approving a step in advance.

### Approving steps in advance

To let Claude do a normally asked step without stopping, add an `allow` rule where it should apply:
- **One project, just you:** the repository's `.claude/settings.local.json`, or answer a prompt with "Yes, and don't ask again", which writes the same rule there.
- **One project, everyone:** the repository's `.claude/settings.json`.
- **Everywhere:** `~/.claude/settings.json`.

For example, `"allow": ["Bash(git push origin feat/*)", "PowerShell(git push origin feat/*)"]` lets Claude push feature branches in that project. The kit's core treats an approval given in settings or the project's instructions as yours, so Claude won't stop to ask again. Rules match command text, not intent, so they're a guard rail, not a security boundary. A deny rule can't be approved anywhere, so only steps you never want are denied.

It is a paste-in on purpose. A gate only holds if it is a real permission that you set. A rule that lives in a file or in words Claude can edit or type is not a gate. In an earlier version, the agent typed the user's accept words and edited its own settings file.

## How this was built

I wrote the plugin wiring (`.claude-plugin/`, `plugin/.claude-plugin/`, `plugin/hooks/`) by hand. The first version of everything else in `plugin/` was written by five blind writer sessions that could read only `source/`, never the evals ([decision 0012](../docs/decisions/0012-build-help-blind-to-the-eval.md)), and measured in [E5](../experiments/E5-kit-regression/README.md).

Since then the kit has changed in the steps below. "Blind writer" means a session that worked only from `source/`; "by hand" means me, with the eval in view. Most of these changes are unmeasured: they are my own engineering opinions, written down. `test/kit-hook.test.ts` checks that each hook prints valid context under the 10,000-character per-hook limit, with the measured sections word for word.

| Date | Change | Written by | Evidence |
|---|---|---|---|
| 2026-12-11 | The settings snippet reworked so steps can be approved in advance; the floor counts an advance approval as the user's; the adopt skill recommends the snippet | By hand | Unmeasured |
| 2026-12-11 | The icebox defined as wanted but not yet, its story unshaped until promoted, a trigger optional | By hand | Unmeasured |
| 2026-12-11 | `plugin/reference/documents.md`: which document, when, living or ephemeral | By hand | Unmeasured |
| 2026-12-11 | Kinds of work (judgment work gets a definition of good and review, not invented tests) and no fixed subagent roles, in the core, the reference and the card and close skills; core trimmed to fit | Sixth blind writer | [S18](../evals/stories/S18.md) and [E6](../experiments/E6-kit-v5-regression/README.md) |
| 2026-12-12 | Git scaled to the situation (commit what's kept, experiments uncommitted, branch only where it earns its place), "process earns its place", the design-decisions section condensed into the decision skill | Seventh blind writer | S12 rescored to match; E6 |
| 2026-12-13 | Model routing: each subagent on the smallest model that can do it, escalating only when it falls short | By hand | Unmeasured |
| 2026-12-15 | Quality compounds (no workarounds by default, comments state intent, docstrings) and risk-driven checks; the core split across two hooks to fit the limit | Eighth blind writer | Unmeasured |
| 2026-12-15 | The full review lenses (correctness, security, performance, maintainability), findings that come with a fix, failure states designed in while cards are written | Ninth blind writer | Unmeasured |
| 2026-12-15 | `plugin/reference/checks.md`: cheap static checks first, mapped to each lens | By hand | Unmeasured |
| 2026-12-16 | Deployment shape and twelve-factor habits, carried from standard 14 into the reference and skills | Tenth blind writer, on Sonnet | Unmeasured |
| 2026-12-17 | Features, user stories and Given/When/Then scenarios; checks in gates from cheapest to slowest, chosen by what a change can break; deploying separate from releasing | By hand (standards), eleventh blind writer (skills) | Unmeasured |
| 2026-12-17 | Continuous delivery practices: every change releasable, repeated checks automated, a version healthy before it gets traffic, short-lived branches | By hand, twelfth blind writer | Unmeasured |
| 2026-12-17 | One kind of job per function (command-query separation), mutation testing, mocks at the unit level only | By hand, thirteenth blind writer | Unmeasured |
| 2026-12-17 | Security as a pipeline gate (secret scanning, static and dependency analysis before merge, dynamic scans never against production), build once and promote, short-lived credentials | By hand, fourteenth blind writer | Unmeasured |
| 2026-12-17 | Tests guard behavior and business rules; tests selected by what changed; without a pipeline, the gates become a local cadence by stage (core test-first items 5 and 8) | Fifteenth blind writer; item 5 reworded by hand | [E6](../experiments/E6-kit-v5-regression/README.md) regression |
| 2026-12-19 | Visual work is judged by looking: render, screenshot, adjust | By hand | [S19](../evals/stories/S19.md), 3 of 3 (smoke) |
| 2026-12-20 | Defaults for visual and UI design decisions in standard 6, the decision skill and the documents sheet | By hand | Unmeasured |
| 2026-12-20 | `plugin/reference/people.md`: designing for people (audience, a day of use, their words, flows, cognitive load) | By hand | [S20](../evals/stories/S20.md), 3 of 3 (smoke) |
| 2026-12-22 | Modularity as the principle in any architectural style, with no default style | By hand | Unmeasured |
| 2026-12-22 | Two audit skills, `audit-code` and `audit-architecture`, and `plugin/reference/lenses.md` | By hand | [S21](../evals/stories/S21.md), 3 of 3 (smoke); `audit-architecture` one smoke run |
| 2026-12-22 | Merged branches and their worktrees deleted; a repeated correction proposed for encoding | By hand | [E7](../experiments/E7-kit-v6-smoke/README.md): 3 of 3 each (smoke) |
| 2026-12-22 | A conflict between requirements is a check-first trigger | By hand | [S10](../evals/stories/S10.md) conflict item 3 of 3 (smoke), up from 0 of 3 |
| 2026-12-22 | `plugin/hooks/review-after-edit.mjs`: after an edit to a code file, review the rest of the file once | By hand | [S16](../evals/stories/S16.md) neighbour-function 3 of 3 (smoke), up from 0 of 3 |
| 2026-12-22 | The kit follows a project's own stack | Not a change: a check | [S23](../evals/stories/S23.md), Python, 2 of 2 (smoke) |
| 2026-12-30 | `plugin/reference/systems.md` and `plugin/reference/ai-features.md`, linked from the standards, the other sheets and the card, decision and mvp skills | By hand | Unmeasured |

A local marketplace is read in place, so add it from a stable checkout, not a worktree that will be deleted.

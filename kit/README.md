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

I wrote the plugin wiring (`.claude-plugin/`, `plugin/.claude-plugin/`, `plugin/hooks/`) by hand. Everything else in `plugin/`, plus `plugin/reference/settings-snippet.json` and the sections above, was written by five blind writer sessions that could read only `source/`, never the evals. Three later edits are mine, not blind, and untested by any eval: the settings snippet's rework so steps can be approved in advance, the floor's clause that an approval given in advance counts as the user's, the adopt skill's recommendation to apply the snippet, the icebox definition (wanted but not yet, story unshaped until promoted, trigger optional), and `plugin/reference/documents.md` (which document, when: living or ephemeral, adapted from an earlier draft). A sixth blind writer later added kinds of work (judgment work gets a definition of good and review, not invented tests) and no fixed subagent roles to the core, the reference, and the card and close skills; I then trimmed the core to fit the hook limit. No eval has tested that change. A seventh writer (2026-12-12) scaled git to the situation (commit what's kept, leave experiments uncommitted, branch only where it earns its place), added "process earns its place", and condensed the design-decisions section into a pointer to the decision skill to fit the hook limit. Those two sections in `source/measured-sections.md` now hold that new wording, which no eval has measured; S12's scoring was updated to match. On 2026-12-13 I added model routing by hand (each subagent on the smallest model that can do its job, escalating only when it falls short) to standard 13 and the core; it is untested. On 2026-12-15 an eighth writer added "quality compounds" (no workarounds by default, a necessary one marked temporary and not to be copied, comments that state intent rather than excuses, docstrings on public code) and risk-driven checks (failure modes as test criteria for money, data, network and security work; security and performance review lenses). The core then outgrew one hook's 10,000-character cap, which Claude Code measures per hook, so I split it into `plugin/context.md` and `plugin/context-code.md`, each loaded by its own SessionStart hook. None of this is measured. Later that day a ninth writer added the full review lenses (correctness, security including authorization, row-level security, tenant isolation, data exposure and dependencies, performance, maintainability), findings that come with a fix, refactor or redesign, and failure states and abuse cases designed in while cards are written. Also unmeasured. I wrote `plugin/reference/checks.md` (cheap checks first: free static checks mapped to each review lens) and its two links from the adopt skill by hand on 2026-12-15; unmeasured. On 2026-12-16 a tenth writer, on Sonnet, carried standard 14's new deployment-shape and twelve-factor habits into the reference, the decision and card skills and the cheap-checks sheet; unmeasured. On 2026-12-17 I wrote into standards 8, 16 and 17 that work is shaped as feature, user story and Given/When/Then scenarios, that checks run in gates from cheapest to slowest (while working, integration, dev, test or QA, staging, production) chosen by what a change can break, and that deploying is separate from releasing with service level objectives as stop signals; an eleventh writer, on Sonnet, carried this into the reference, the card, close and release skills and the two reference sheets. Unmeasured. Later that day I added continuous delivery practices to standards 5, 14, 16, 17 and 20 (every change releasable, release at the granularity of test, repeated checks automated, a lean or multi-environment pipeline by profile, a version healthy before it gets traffic, an escaped failure treated as a missing check, short-lived branches), and a twelfth writer, on Sonnet, carried them into the reference and the release, debug, close and adopt skills and the cheap-checks sheet. Unmeasured. I then added to standards 14 and 16, and as one line in the core's code section, that each function has one kind of job (command-query separation: a query, a command or an in-memory transformation, with workflows as thin coordinators), that mutation testing shows a test is real, and that mocks belong at the unit level while integration tests check real interactions; I named mutation tools in the cheap-checks sheet by hand, and a thirteenth writer, on Sonnet, carried the rest into the reference, the reviewer and the card and debug skills. Unmeasured. On 2026-12-17 I also added to standards 16 and 17 that security is a pipeline gate (secret scanning, SAST, SCA and container and infrastructure linting before merge; DAST against preview, dev and test, never an active scan against production; one tool per job), that an artifact is built once and promoted, and that pipelines use short-lived OIDC credentials, and the matching tools to the cheap-checks sheet by hand; a fourteenth writer, on Sonnet, carried the standards into the reference and the adopt and release skills, and I added the lean gate's passive scan to the release skill by hand. Unmeasured. Still on 2026-12-17, I added to standard 16 that tests guard user behavior and business rules rather than what can't break, that tests are selected by what changed and what depends on it, and that without a pipeline the gates become a local cadence by stage (related tests while editing, static checks before a commit, the unit and integration suite before merging, slow suites before a release); a fifteenth writer, on Sonnet, carried it into the reference, the close and debug skills and the core's test-first items 5 and 8, and I reworded item 5 by hand for clarity. Those two measured items in `source/measured-sections.md` now hold that wording, which S10 has not measured. On 2026-12-19 I added by hand, to the standards' kinds of work, the core's kinds-of-work paragraph and the routing rule, that visual work is judged by looking: render it, look at a screenshot, adjust and look again, and route it to a model with vision that does visual design well when the session can't see. Unmeasured. On 2026-12-20 I added by hand, to standard 6, the decision skill and the documents sheet, defaults for visual and UI design decisions: which design doors to record, what a record holds, ephemeral versus living, and when one rises to a project decision, with a design tool's or the user's own way taking precedence. Unmeasured. Also on 2026-12-20 I added by hand a "designing for people" sheet (`plugin/reference/people.md`: audience and baseline knowledge, a day of use, nouns and verbs in the audience's words, views and flows, cognitive load, first use to power use and agents), with matching lines in standards 3 and 8, the core, the card and docs skills and the documents sheet. Unmeasured. On 2026-12-22 I reworded standard 14 and the decision skill by hand so modularity is the principle in any architectural style and no style is the default; the earlier text called a monolith or modular monolith "the usual start". Unmeasured. Also on 2026-12-22 I wrote by hand two audit skills, `audit-code` (technical debt and hygiene, lenses 1 to 20) and `audit-architecture` (recovering the design, patterns and decision history, with backfilled records marked reconstructed), and `plugin/reference/lenses.md`, from a private compilation of the owner's engineering opinions. Unmeasured beyond a smoke run. Also on 2026-12-22 I added two items to the core's workflow section, with matching lines in standards 19 and 23 and the retro skill: once a branch is merged, delete it locally and on the remote and remove its worktree unless the user asks to keep it; and note a habit correction in the inbox, then propose encoding it when it recurs, scoped to the repo or to the user's own setup. Smoke-tested in [E7](../experiments/E7-kit-v6-smoke/README.md): branch clean-up 3 of 3; repeated corrections 0 of 3 as first written, because sessions noted them in Claude Code's memory rather than the inbox; the line now names both, and S22 was rerun with memory carried between sessions. Two older misses that E6 found and E7 confirmed got new wording on 2026-12-22: a conflict between requirements is now a check-first trigger (ask before building), and the build-time check and capture rule now cover code next to the edit; see E7 for the retest. `test/kit-hook.test.ts` checks that each hook prints valid context under the 10,000-character per-hook limit, with the measured sections verbatim.

A local marketplace is read in place, so add it from a stable checkout, not a worktree that will be deleted.

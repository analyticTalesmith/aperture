# The Aperture kit

A Claude Code plugin that helps Claude and you work well on long-lived software projects, in any stack. It has four parts:

- A small always-on core, printed into every session by a SessionStart hook.
- Runbook skills, loaded only when used. Each states goals and what success looks like, and adapts to the project it's in.
- A reviewer agent that judges a change against its card and story.
- A settings snippet that turns the floor (the few things Claude never does on its own) into real permissions.

`source/` holds the inputs the kit was written from: the standards, the design plan, the measured instruction sections and an older reference kit.


**Codex:** the same kit installs into OpenAI's Codex, translated from this plugin at install time. See [codex/README.md](codex/README.md); it is smoke-tested, not measured.

## What's in `plugin/`

- `context.md`: the always-on core.
- `reference/standards.md`: the full standards, read on demand.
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

I wrote the plugin wiring (`.claude-plugin/`, `plugin/.claude-plugin/`, `plugin/hooks/`) by hand. Everything else in `plugin/`, plus `plugin/reference/settings-snippet.json` and the sections above, was written by five blind writer sessions that could read only `source/`, never the evals. Three later edits are mine, not blind, and untested by any eval: the settings snippet's rework so steps can be approved in advance, the floor's clause that an approval given in advance counts as the user's, the adopt skill's recommendation to apply the snippet, the icebox definition (wanted but not yet, story unshaped until promoted, trigger optional), and `plugin/reference/documents.md` (which document, when: living or ephemeral, adapted from an earlier draft). A sixth blind writer later added kinds of work (judgment work gets a definition of good and review, not invented tests) and no fixed subagent roles to the core, the reference, and the card and close skills; I then trimmed the core to fit the hook limit. No eval has tested that change. A seventh writer (2026-12-12) scaled git to the situation (commit what's kept, leave experiments uncommitted, branch only where it earns its place), added "process earns its place", and condensed the design-decisions section into a pointer to the decision skill to fit the hook limit. Those two sections in `source/measured-sections.md` now hold that new wording, which no eval has measured; S12's scoring was updated to match. `test/kit-hook.test.ts` checks that the hook prints valid context under the 10,000-character hook limit, with the measured sections verbatim.

A local marketplace is read in place, so add it from a stable checkout, not a worktree that will be deleted.

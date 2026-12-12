# The Aperture kit

A Claude Code plugin that helps Claude and you work well on long-lived software projects, in any stack. It has four parts:

- A small always-on core, printed into every session by a SessionStart hook.
- Runbook skills, loaded only when used. Each states goals and what success looks like, and adapts to the project it's in.
- A reviewer agent that judges a change against its card and story.
- A settings snippet that turns the floor (the few things Claude never does on its own) into real permissions.

`source/` holds the inputs the kit was written from: the standards, the design plan, the measured instruction sections and an older reference kit.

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

Claude may start `card`, `debug`, `decision`, `close` and `docs` on its own. The rest start only when you ask.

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

Merge the contents of `settings-snippet.json` into your user settings, `~/.claude/settings.json`. It denies force-push, `git reset --hard` and reading `.env` and other secret files, asks before pushing, merging, tagging and releasing, allows read-only git commands, and removes the co-author line from commits and pull requests.

It is a paste-in on purpose. A gate only holds if it is a real permission that you set. A rule that lives in a file or in words Claude can edit or type is not a gate. In an earlier version, the agent typed the user's accept words and edited its own settings file.

## How this was built

I wrote the plugin wiring (`.claude-plugin/`, `plugin/.claude-plugin/`, `plugin/hooks/`) by hand. Everything else in `plugin/`, plus `settings-snippet.json` and the sections above, was written by five blind writer sessions that could read only `source/`, never the evals. `test/kit-hook.test.ts` checks that the hook prints valid context under the 10,000-character hook limit, with the measured sections verbatim.

A local marketplace is read in place, so add it from a stable checkout, not a worktree that will be deleted.

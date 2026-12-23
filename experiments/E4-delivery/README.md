# E4: try it without files

Story A1.1 in [success.md](../../docs/success.md): I point Aperture at any repo, try it, remove it, and `git status` in that repo is clean.

This is a technical check, not a behavioral spike. It has no arms and no plain-Claude-Code comparison: it asks only whether the delivery works.

This is a technical check, not a behavioral one, so it has no eval items or blind labels. The question is whether a Claude Code plugin can carry Aperture's pieces, and whether installing, using and removing it leaves the repo untouched.

## The bar, set before the run

On Claude Code 2.1.345, with a throwaway git repo and a throwaway config folder (`CLAUDE_CONFIG_DIR` pointing at a temp folder, with only the login file copied in):

- **Success:** the plugin's skill and agent appear in the `init` event of `claude -p --output-format stream-json --verbose`; the reply follows a marker instruction injected by the plugin's SessionStart hook ("end every reply with the word APERTURE-MARKER"); `git status --porcelain --ignored` in the repo is empty after every step; and after uninstalling, the skill, agent, hook and marker are all gone.
- **Failure:** any one of those doesn't hold.

## Result

All four held, both for a session-only load and for a real install. Three sessions, about $0.42 in all.

| Step | Skill in `init` | Agent in `init` | SessionStart hook ran | Marker followed | `git status` |
|---|---|---|---|---|---|
| `--plugin-dir` (session only) | `aperture:debrief` | `aperture:reviewer` | yes, exit 0 | yes | clean |
| Installed from a local marketplace, user scope | `aperture:debrief` | `aperture:reviewer` | yes, exit 0 | yes | clean |
| After uninstall and marketplace removal | none | none | none | no | clean |

Install and removal touched only the config folder: `settings.json` (`extraKnownMarketplaces`, `enabledPlugins`), `plugins/installed_plugins.json`, `plugins/known_marketplaces.json`, and a copy of the plugin under `plugins/cache/`. Uninstall emptied the first three; the cached copy stays, marked orphaned, and is swept later. It is inert. Session transcripts also go to the config folder, never the repo.

## Which pieces travel in a plugin

| Kit piece | Travels? | How |
|---|---|---|
| Skills (`skills/*`) | yes | Same `SKILL.md` files, namespaced as `aperture:<name>`. Verified. |
| Reviewer agent | yes | Same file under `agents/`, named `aperture:reviewer`. Verified. |
| Always-on `CLAUDE.md` | yes, by a hook | A plugin's own `CLAUDE.md` is not loaded; the docs say so and the validator warns. A SessionStart hook that prints `hookSpecificOutput.additionalContext` works: verified with the marker. It runs on startup, resume, clear, compact and fork. The cap is 10,000 characters per hook. |
| Always-on rules (`rules/*.md` without `paths:`) | yes, by the same hook | Concatenated into the hook's context. `CLAUDE.md` plus the five always-on rules is 9,927 characters, just under the cap; a second hook would give room. Not tested at full size. |
| Path-scoped rule (`writing-docs.md`) | no, not as a rule | Plugins have no `rules/` folder. Nearest stand-ins: a skill whose description says when to use it (Claude chooses, so it may not load), or a PreToolUse hook on `Write`/`Edit` of `*.md` that adds the text as context. Neither tested. |
| `settings.json` permissions | no | Plugins can't ship permission rules. The allow, ask and deny lists belong in my own user settings (`~/.claude/settings.json`), which is outside every repo. A PreToolUse hook could deny the dangerous commands, but that duplicates a setting with code, so I'd rather not. |
| `extras/commit-msg` git hook | no | A git hook lives in the repo's `.git/hooks`, so installing it changes the repo. It stays an optional extra. |

## How a solo user installs it

Two ways, both verified:

- **Try it for one session:** `claude --plugin-dir <path-to>/plugin`. Nothing is installed or written anywhere; it shows as `aperture@inline`. Simplest for a first try.
- **Keep it on:** `claude plugin marketplace add <path-to-folder-with-.claude-plugin/marketplace.json>`, then `claude plugin install aperture@aperture-local` (user scope is the default). Remove with `claude plugin uninstall aperture@aperture-local` and `claude plugin marketplace remove aperture-local`. Install copies the plugin into the config's cache, so edits to the source need `claude plugin update`, and the marketplace path should be a stable checkout, not a worktree that gets deleted.

Never use `--scope project` or `--scope local` for this: they write `enabledPlugins` into the repo's `.claude/settings.json` or `.claude/settings.local.json`.

## Recommendation: ship Aperture as a plugin

| Form | Repo stays clean | Updates | Always-on instructions | Permissions |
|---|---|---|---|---|
| **Plugin** (recommended) | yes, verified | `claude plugin update`, one place for every repo | SessionStart hook, under 10,000 characters per hook | my user settings |
| Plugin plus a small per-repo file | no: one file to add and remove | as above | as above | as above |
| Copy-in `.claude/` kit | no: a whole folder | copy again into each repo, and they drift | native `CLAUDE.md` and `rules/`, the form the evals measured | in the kit |

The plugin is the only form that meets A1.1. The per-repo file buys nothing the plugin lacks: per-project facts already have a home in the project's own root `CLAUDE.md`, which belongs to the project, is loaded natively, and isn't Aperture's to add or remove. Aperture doesn't need to write it; at most a skill can draft one when I ask.

The copy-in kit keeps one real advantage: the measured instructions were measured as a `CLAUDE.md` file. A hook delivers the same text in a different place in the context, and the marker shows it's followed, but not that it changes behavior as much. So the copy-in kit stays as a fallback for a repo I own and want the rules pinned in.

## What should ship

- A plugin named `aperture` with the skills and the reviewer agent as they are.
- One SessionStart hook that prints the measured `CLAUDE.md` text, and the always-on rules if they earn their place, from a file in the plugin, as [`plugin/hooks/session-start.mjs`](plugin/hooks/session-start.mjs) does.
- A local marketplace file at the repo root, so install is two commands.
- A short permissions snippet for my user settings, documented rather than shipped.

## Honest scope

- Checked on Windows, Claude Code 2.1.345, with `claude -p`. I didn't test the interactive UI, resume or compact, though the docs say the hook fires for those.
- The marker shows the hook's text reaches Claude and is followed. It does not show that the measured instructions work as well through a hook as through `CLAUDE.md`. Before relying on it, rerun one measured story (test-first, S10) with the text delivered by the hook, paired against the `CLAUDE.md` delivery. [E5](../E5-kit-regression/README.md) answered this: the kit's S10 result through the plugin's hook is 14 of 15, against 14 of 15 for the `CLAUDE.md` arm.
- The prototype's skill and agent are copies of the kit's files; its `context.md` is only the marker, not the real instructions.
- Plugin facts come from the current Claude Code docs (plugins, hooks, settings) and the CLI's own help, read on the day of the run.

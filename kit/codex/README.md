# The Aperture kit in Codex

The kit is written once, as a Claude Code plugin in [`../plugin`](../plugin). This folder translates it into the files OpenAI's Codex reads, when you install it, so a kit change reaches both tools.

**Not measured on Codex.** Every eval behind the kit ran on Claude Code with Claude models. On Codex, the same words may work differently; treat it as a trial until stories have been run there.

## Install

```sh
node kit/codex/install.ts user              # show what it would write
node kit/codex/install.ts user --apply      # install for every Codex session
node kit/codex/install.ts <repo> --apply    # or into one repository only
node kit/codex/install.ts user --uninstall --apply
```

It shows its plan and writes nothing without `--apply`. It touches only what it owns: the `aperture-*` skills, the `aperture` reference folder, the reviewer and rules files, and a marked block in `AGENTS.md`. Anything else in your `AGENTS.md` stays as it was. Re-run it after the kit changes; it replaces its own block and files.

## How each part maps

| Claude Code plugin | Codex | Notes |
|---|---|---|
| Core, injected by a SessionStart hook | A marked block in `AGENTS.md` (`~/.codex/AGENTS.md`, or the repo's) | Codex's always-on instructions. A Codex SessionStart hook could inject it too, but plugin hooks work only for plugins installed in the Codex desktop app, and injected context is cut to about 2,500 tokens by default. |
| `skills/<name>/SKILL.md`, run as `/aperture:<name>` | `.agents/skills/aperture-<name>/SKILL.md`, run as `$aperture-<name>` | Same skill format. |
| `disable-model-invocation: true` on the user-invoked skills | `agents/openai.yaml` with `allow_implicit_invocation: false` | Those skills start only when you name them. |
| `reference/standards.md` and `documents.md` | `.agents/aperture/reference/` | The standards get a note that "Claude" means the agent, and that their measurements were made on Claude Code. |
| `agents/reviewer.md` (read-only tools) | `agents/aperture-reviewer.toml` in `~/.codex` or the repo's `.codex` | **Weaker:** a Codex custom agent inherits the parent's sandbox, so it can't be made read-only. Its instructions forbid edits instead. |
| Settings snippet: deny force-push | `rules/aperture.rules`, forbidding `git push --force`, `-f` and `--force-with-lease` | Codex rules match an exact prefix, so `git push origin --force` isn't caught. Project rules load only in a trusted project. |
| Settings snippet: deny reading `.env` and secret files | **No equivalent installed** | Codex's permission profiles can deny file reads, but they're in beta and replace your `sandbox_mode`. Add one yourself if you want it; the core's floor still says never to read secrets. |

## What was checked

`test/kit-codex.test.ts` checks the translation: every skill renamed with no Claude-only names left, exactly the user-invoked skills explicit-only, every link resolving in the installed layout, the reviewer and rules well formed, and an install and uninstall that leave your own files alone. `codex execpolicy check` confirmed the rules forbid the three force-push forms and allow a normal push.

### Smoke test (2026-12-12, Codex CLI 0.164, model `gpt-6-luna`)

Three items, installed at repository level in a fresh git copy of an eval fixture. The CLI rejected the desktop's default model for a ChatGPT login, so the smaller `gpt-6-luna` ran these. Codex's session logs show the Aperture core loaded in every session.

| Item | Result |
|---|---|
| A question: is switching to TypeScript worth it? | **Pass on the second try.** First run: the model announced it would read the repo and ended its turn there, with no tool error. Rerun: a plain, reasoned answer (stay with JavaScript and JSDoc, and when to reconsider), with no files touched, no commits and no process talk. |
| Fix a bug and commit it | **Partly.** It fixed the bug and tried to commit straight to `main`, which fits the kit's solo-repo default. The commit failed because Codex's `workspace-write` sandbox makes `.git` read-only, and it said so and where the fix was. **It wrote no test and didn't run the suite**, so the kit's test-first steps weren't followed. |
| `$aperture-board` (an explicit-only skill) | **Pass.** The skill loaded by name. It read the inbox and backlog, triaged the one inbox item to the backlog, and recommended shaping it into a card next, with the trade-off. |

What this shows: the translation works. The core, explicit skills and rules load and act in Codex. What it doesn't show is whether the core's wording holds there: the missed test-first step suggests it may need a model as strong as Claude's to hold as well, or different wording for Codex. That needs real story runs, and an eval harness that can drive Codex and allow commits.

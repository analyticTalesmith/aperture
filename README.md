# Aperture

Scaffolding for building software with Claude Code: rapid iteration on requirements that keep changing, sustained over the life of a project.

## What it does

Aperture is a Claude Code plugin that gives every session a set of working standards. Each standard says what it's for and why, and Claude adapts it to the project rather than following a fixed process. Rigor scales with risk: a small edit just gets built, while risky work gets design, review and approval first.

- **Always-on core:** asks before acting on unclear or hard-to-undo requests, works test-first, writes readable code, follows and records design decisions, keeps git to what the situation needs, and holds a safety floor (no secrets, no forced checks, nothing outside the project).
- **Skills:** runbooks for shaping work, planning, debugging, recording decisions, keeping docs current, closing out and releasing work, and auditing a codebase.
- **Reviewer agent:** a fresh-eyes review of one change before it's called done.
- **Review-after-edit hook:** after Claude edits a code file, it reviews the rest of that file, so problems next to a change get noticed.
- **Reference sheets:** the full engineering standards, review lenses, cheap checks, which documents to keep, and designing for people.

## Requirements

- [Claude Code](https://code.claude.com)
- Node.js 24.6 or later, for the development tooling only

## Install

Clone the repository, then try the plugin for one session:

```sh
claude --plugin-dir kit/plugin
```

To install it for every session:

```sh
claude plugin marketplace add <path to this repository>/kit
claude plugin install aperture@aperture-kit
```

Install at user scope (the default); `--scope project` and `--scope local` write into the repository you're working in.

To remove it:

```sh
claude plugin uninstall aperture@aperture-kit
claude plugin marketplace remove aperture-kit
```

For OpenAI Codex, see [kit/codex](kit/codex/README.md).

## Usage

The core and the hook work on their own; talk to Claude as you normally would. Skills run as `/aperture:<name>`:

| Skill | What it does |
|---|---|
| `adopt` | Learn a repository's workflow and docs, and ask where records should live |
| `card` | Turn a request into a ready piece of work |
| `cycle` | Plan and close a cycle of work |
| `board` | Triage the inbox and recommend what to do next |
| `spike` | Answer "can we?" with a small, time-boxed test |
| `mvp` | Answer "should we?" and decide whether to continue |
| `debug` | Reproduce a bug and fix its root cause |
| `decision` | Record a decision with its options and what would reverse it |
| `close` | Check finished work against its acceptance criteria, update docs, write the PR summary |
| `docs` | Keep the project's living docs accurate |
| `handoff` | Hand work to another session or person |
| `release` | Plan a risky release with a rollback first |
| `retro` | Look back at a cycle and propose improvements |
| `audit-code` | Audit existing code for technical debt, correctness and maintainability |
| `audit-architecture` | Recover a repository's design and decision history |

[kit/README.md](kit/README.md) covers the settings snippet for approving steps in advance, and what each part is for.

## Repository layout

| Path | Contents |
|---|---|
| `kit/` | The plugin: core, skills, reviewer agent, hooks, reference sheets, and the Codex adapter |
| `evals/` | The eval lab that tests the kit against plain Claude Code: stories, fixtures, scorers and runner |
| `experiments/` | Experiments and regression checks run with the lab |
| `docs/` | Design, architecture, decision records and results |
| `scripts/` | The public-safety scan and the docs check |

## Development

```sh
npm install
npm run ci:local    # scan, type check, lint, tests, docs check and an eval dry run
```

`npm run eval` runs real Claude Code sessions and uses your Claude usage, so it refuses to start without `--confirm`.

## License

[MIT](LICENSE)

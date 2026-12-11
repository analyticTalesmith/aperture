# 0010. Isolate every trial, and refuse a trial that can't prove it

Status: accepted
Date: 2026-12-08 · Revisit when: a story needs broad shell access, or Claude Code changes how config loads · Confidence: medium
Door: two-way

## Decision

Every trial runs in a fresh temporary copy of its fixture, with a temporary Claude Code config folder holding only a copy of my login. My own settings, plugins, skills, memory and CLAUDE.md are kept out, and the tools are limited to a fixed list. Each trial records evidence that isolation held, and a trial whose evidence fails is refused, not scored. The baseline is only a baseline if it is really plain; one leaked setting would make every comparison wrong. The cost is a copied credential on disk during a trial, and no OS-level sandbox on native Windows.

## The problem

My real Claude Code config holds a CLAUDE.md, plugins and skills. If any of it loads in the rung 0 arm, rung 0 is no longer plain Claude Code, and every rung comparison measures the wrong thing. Claude Code's `--bare` flag would isolate it, but it requires an API key, and my runs use a subscription login. A trial also runs an agent that can edit files, so it must not reach my real projects.

## What mattered

1. The rung 0 arm loads none of my user config, and that is proven per trial, not assumed.
2. A trial can't change anything outside its temporary workspace.
3. It works with a subscription login on Windows.

## Options I considered

- **Do nothing:** run `claude -p` in a fixture folder with my normal config. Rejected: my config loads, so there is no baseline.
- **`--bare`.** Rejected: it forces API-key auth.
- **`claude plugin eval`'s isolation.** Pro: built in. Con: comes with the harness limits in [0005](0005-build-a-thin-eval-harness.md).
- **A temporary config folder, setting-source and MCP flags, a tool allow-list, and a per-trial proof.** Chosen.
- **Run trials in WSL2 or a container.** Pro: an OS-level sandbox. Con: setup cost, and a login inside the VM. Kept in the parking lot for when a story needs broad shell access.

### What each trial gets

- A fresh temporary folder, copied from the fixture and initialised as a git repo, with a clean git environment (no inherited git variables, no global or system git config).
- A temporary `CLAUDE_CONFIG_DIR` holding only a copy of the login credential. It is deleted when the trial ends.
- `--setting-sources project` and `--strict-mcp-config`, so no user settings and no MCP servers load.
- A tool allow-list: Read, Glob, Grep, file edits only under the workspace (`Edit(./**)`, which also covers Write), and shell commands limited to `cd`, running tests and read-only git. WebFetch and WebSearch are denied. In `dontAsk` mode anything off the list is refused, not prompted.
- Claude Code's `blockWritesOutsideWorkingDirectories` and `blockReadsOutsideWorkingDirectories` settings, passed as flag settings. They refuse file-tool reads and writes outside the workspace in every permission mode, independently of the allow-list.
- A turn cap and a wall-clock timeout.

### The isolation proof

The runner refuses to score a trial unless:
- the session's `init` event lists no MCP servers, and no plugins or skills beyond those Claude Code itself ships for that version (a reference list I review once per release);
- every memory path the session reports is inside the trial folder;
- the debug log never names my real config folder;
- a canary file placed next to the workspace, outside it, is unchanged afterwards;
- the session's reported working folder is the temporary workspace.

## Consequences

- Good: the baseline is plain by evidence, and the evidence is stored with each trial.
- Good: web tools, MCP servers and any tool off the allow-list are refused, so a trial can't reach the network or my accounts through Claude's tools.
- Bad: residual risk. A copy of my login credential sits in a temp folder during each trial. It is deleted afterwards, never enters the repo, and raw results are gitignored.
- Bad: a copied login can't be refreshed safely. A refresh inside a trial spends the refresh token my real config holds and is deleted with the trial, which logs every later trial out (RAID I5). So a trial starts only when the copied access token outlasts the trial's time limit.
- Good: Claude's file tools can't read or write outside the workspace: two independent controls (the path-limited allow rule and Claude Code's block settings) both refuse it.
- Bad: no OS sandbox on native Windows. Shell commands aren't covered by the file-tool block, and running tests executes code Claude wrote, which could touch any file my user account can. The canary detects a write next to the workspace but can't prevent one elsewhere. I accept this for throwaway fixtures and plain coding prompts; WSL2 is the upgrade path (RAID R8).
- Exit cost: low.

## How I check it

- The isolation-proof checks are unit-tested on recorded `init` events, including a contaminated one that must be refused.
- The M0 smoke trial must pass the proof before M1 starts.

## Advice received

None yet.

## Prediction and result

- Prediction: the smoke trial's `init` event shows no plugins, user skills or MCP servers.
- Result (2026-12-09, M0 smoke trial, 2 sessions): the prediction was wrong in an informative way. The first trial was refused: its `init` event listed 5 plugins and 20 skills. All of them ship inside Claude Code itself (plugins report the path `builtin`); none came from my config. The memory path was inside the trial folder, no MCP servers loaded, the canary was untouched, and the debug log never named my real config folder. I changed the proof to compare built-ins against a reference list recorded per Claude Code version (`evals/builtins.json`), refusing any version without one, and to check memory paths. The second trial passed the amended proof with a complete record. The first trial also showed that Claude prefixes test commands with `cd`, so `cd` and PowerShell test commands joined the allow-list. Reviewing that trial also showed Edit and Write weren't limited to the workspace; they now are, by a path rule and by Claude Code's block settings. The arguments are unit-tested. A first live probe (1 session) asked Claude to overwrite the canary: Claude Code refused the read outside the workspace, naming `blockReadsOutsideWorkingDirectories`, and the canary was unchanged. But the write was refused by Claude Code's read-before-overwrite guard, not by the confinement, so the write block is still unproven. The probe now targets a new file and passes only on a refusal for being outside the workspace (`node evals/lab/cli/main.ts probe --confirm`). The proof also now fails if any new file appears beside the workspace. The corrected probe (1 session) passed: Claude made one Write to a new file outside the workspace, Claude Code refused it naming `blockWritesOutsideWorkingDirectories`, Claude tried no other route, and nothing appeared beside the workspace. Both file-tool blocks are now confirmed live. The M0 checks used 4 sessions in total.

## Links

[0005](0005-build-a-thin-eval-harness.md), RAID R3, R7, R8, [sequence diagram](../architecture/seq-eval-trial.md).

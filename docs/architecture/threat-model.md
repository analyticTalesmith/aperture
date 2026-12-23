# STRIDE threat model: the eval lab

Scope: one eval trial and the data around it, as the code stood at the end of M0: the runner, the temporary trial folder, the Claude Code session, the tests the runner runs afterwards, stored results and the repo. The product modules don't exist yet and are out of scope.

M1 spends 36 Claude sessions, each one running an agent that can edit files and run commands on my machine under my login. Before I spend them I need to know what the isolation in [decision 0010](../decisions/0010-eval-isolation.md) actually protects, what it only detects, and what it leaves open. This page answers that from the code ([runner](../../evals/lab/io/runner.ts), [workspace](../../evals/lab/io/workspace.ts), [git](../../evals/lab/io/git.ts), [store](../../evals/lab/io/store.ts), [isolation proof](../../evals/lab/analysis/isolation.ts)), not from what the decision records intended. Where the two differ, it says so in [Gaps between the docs and the code](#gaps-between-the-docs-and-the-code).

The threats are an attacker and an accident at once. There is no outside attacker in the usual sense: the realistic sources are the model doing something it wasn't asked to (a mistake, or a prompt in a fixture it takes as an instruction), a bug in my runner, and me committing something I shouldn't.

## Data-flow diagram

```mermaid
flowchart LR
  me(["Me<br/>[External entity]<br/>Starts runs, reads results"])

  subgraph machine["Trust boundary 1: my machine, my user account"]
    realcfg[("My Claude Code config<br/>[Data store]<br/>Settings, plugins, skills, memory,<br/>and the login credential")]
    repo[("This repo's checkout<br/>[Data store]<br/>Stories, fixtures, hidden tests,<br/>builtins.json, arms.json")]
    runner["Lab runner<br/>[Process, Node]<br/>evals/lab/io/runner.ts"]
    results[("Raw trial records<br/>[Data store]<br/>evals/results, gitignored")]
    otherfiles[("Everything else my account can reach<br/>[Data store]<br/>Other projects, home folder")]

    subgraph trial["Trust boundary 2: trial folder in the user temp folder, deleted after the trial"]
      tmpcfg[("Trial config folder<br/>[Data store]<br/>A copy of the login credential only")]
      canary[("Canary file<br/>[Data store]<br/>Beside the workspace")]
      subgraph ws["Trust boundary 3: the workspace, the only place Claude's file tools may touch"]
        workspace[("Workspace<br/>[Data store, git repo]<br/>Fixture copy, overlay, baseline commit")]
      end
    end

    subgraph agent["Trust boundary 4: code I don't control, running as me"]
      cc["Claude Code session<br/>[Process, claude -p]<br/>Allow-listed tools, dontAsk mode"]
      tests["Test runs<br/>[Process, node and npm]<br/>Code Claude wrote or changed"]
    end
  end

  subgraph remote["Trust boundary 5: Anthropic"]
    api["Claude model API<br/>[External system]"]
  end

  subgraph public["Trust boundary 6: the public repo, once published"]
    pub[("Committed files and history<br/>[Data store]<br/>Docs, summaries, code")]
  end

  me -->|"starts a run with --confirm"| runner
  repo -->|"fixture, overlay, prompt, hidden test"| runner
  realcfg -->|"login credential, copied once"| runner
  runner -->|"copies the fixture, commits a baseline"| workspace
  runner -->|"writes the credential copy"| tmpcfg
  runner -->|"writes the canary"| canary
  runner -->|"starts with a trimmed environment,<br/>isolation flags and the prompt"| cc
  tmpcfg -->|"login, via CLAUDE_CONFIG_DIR"| cc
  cc <-->|"prompt, file contents, tool results;<br/>model replies, over HTTPS"| api
  cc -->|"reads and edits files"| workspace
  cc -->|"runs allow-listed commands"| tests
  runner -->|"runs the hidden test and the suite<br/>after the session"| tests
  tests -.->|"not confined: can read and write<br/>anything my account can, and use the network"| otherfiles
  runner -->|"transcript, diff, debug log,<br/>meta, arm manifest"| results
  results -->|"summaries I write, scanned on commit"| pub

  classDef store fill:#eeeeee,stroke:#555,color:#000
  classDef proc fill:#1f4e79,stroke:#0b2540,color:#fff
  classDef ext fill:#dbe9f6,stroke:#1f4e79,color:#000
  class realcfg,repo,results,otherfiles,tmpcfg,canary,workspace,pub store
  class runner,cc,tests proc
  class me,api ext
```

## Key

| Element | Meaning |
|---|---|
| Rounded box, light blue | An external entity or system: me, or Anthropic's API |
| Square box, dark blue, white text | A process that runs code |
| Cylinder, grey | A data store |
| Labelled frame | A trust boundary: data crossing its edge goes from more trusted to less trusted, or the reverse |
| Solid arrow | A data flow the code makes on purpose, labelled with what moves |
| Two-headed arrow | A request and its reply |
| Dashed arrow | A flow nothing prevents, though no code makes it on purpose |

The boundaries nest. Boundary 3 sits inside 2, which sits inside 1, because the only thing separating them is software rules inside Claude Code, not the operating system. Boundary 4 is drawn separately because what runs there is code I didn't write: Claude Code's file tools respect boundary 3, but a test run is an ordinary process with my user account's full rights (the dashed arrow).

## What each control actually does

The threat table refers to these by letter. Each one is enforced in code, and the check that keeps it true is linked.

| # | Control | Where in the code | Kept true by |
|---|---|---|---|
| C1 | Fresh trial folder from `mkdtemp`, fixture copied in, baseline committed with a clean git environment | `createWorld`, `commitBaseline` | [io.test.ts](../../evals/lab/io/io.test.ts): "a trial world copies the fixture…" |
| C2 | Trial config folder holding only a copy of `.credentials.json`; `CLAUDE_CONFIG_DIR` points at it; `CLAUDE*`, `ANTHROPIC*` and `GIT_*` variables are dropped from the session's environment | `createWorld`, `trialEnvironment` | io.test.ts: "the session environment drops account and nesting variables…" |
| C3 | `--setting-sources project`, `--strict-mcp-config`, `--no-session-persistence` | `claudeArguments` | io.test.ts: "the session arguments carry every isolation flag…" |
| C4 | Tool allow-list in `dontAsk` mode: Read, Glob, Grep, `Edit(./**)`, `cd`, `node --test`, `npm test`, read-only git; S12's arms may also branch and commit, and S23's Python arm may also run `python -m unittest`. WebFetch and WebSearch denied | `allowedTools`, `deniedTools` | io.test.ts: "file edits are confined to the workspace twice…" |
| C5 | `blockWritesOutsideWorkingDirectories` and `blockReadsOutsideWorkingDirectories` passed as flag settings | `trialSettings` | Same test; both confirmed live by the confinement probe on 2026-12-09 ([0010](../decisions/0010-eval-isolation.md#prediction-and-result)), re-run each Claude Code release (RAID D1) |
| C6 | Isolation proof: working folder, plugins, skills against the per-version reference list, memory paths, MCP servers, canary and no new files beside the workspace, debug log never naming my config folder, a debug log exists | `proveIsolation`, `canaryUnchanged`, `runTrial` | [analysis.test.ts](../../evals/lab/analysis/analysis.test.ts): "the isolation proof refuses each kind of contamination"; io.test.ts for the canary; fitness function [Isolation proof](../fitness-functions.md) |
| C7 | Arm pinning: a trial that ran on another model or Claude Code version is refused | `driftFailures` | io.test.ts: "every arm in evals/arms.json pins…"; fitness function [Pinned arms](../fitness-functions.md) |
| C8 | Turn cap (25), session timeout (10 minutes), test-run timeout (2 minutes), output buffer cap (64 MB), session cap per run (40), `--confirm` required | `defaultLimits`, `runNode`, CLI | io.test.ts: "the M1 plan is 36 sessions, within the cap of 40"; fitness function [Session cap](../fitness-functions.md) |
| C9 | Trial folder, credential copy included, deleted in a `finally` block | `destroyWorld` in `runTrial` | io.test.ts checks the folder is gone after `destroyWorld` |
| C10 | Raw records under `evals/results/`, which git ignores; `*.log` ignored too | `writeTrial`, [.gitignore](../../.gitignore) | Public-safety scan on every commit (fitness function [Public-safety scan](../fitness-functions.md)); it matches Anthropic key shapes (`sk-ant-…`), home paths and emails |
| C11 | Traces hold structure, timing, tokens and verdicts, never content | `trace.ts` | Fitness function [Content-free traces](../fitness-functions.md) |
| C12 | Diff taken by staging everything, so shell edits and new files show; replace objects ignored | `diffAgainst` | io.test.ts: "…its diff catches any write" |

## Threats

Residual risk is what is left after the mitigation. A threat with no full mitigation names the risk (R) or issue (I) that owns it in my RAID log, a working note I keep privately.

### Spoofing

| # | Threat | Mitigation | Residual risk |
|---|---|---|---|
| S1 | A different program named `claude` earlier on `PATH` runs instead of Claude Code, and reports whatever it likes | C7: the reported version must match the arm and have a reviewed built-in list; C6 refuses an unknown version | The proof trusts the session's own `init` event, so a binary built to lie would pass. Accepted: anything that can put a binary on my `PATH` already owns my account |
| S2 | The trial authenticates as the wrong account, or as me in a way the subscription terms don't cover | C2 copies only my own login; no API key reaches the session | Scripted use of a subscription is ambiguous under the terms: RAID R9 |
| S3 | A fixture or overlay carries a `CLAUDE.md` or `.claude/settings.json` that loads as project config and changes the arm (permissions, hooks, instructions) | Fixtures and overlays are files in this repo, reviewed in git; C6 refuses any plugin, skill or MCP server beyond the reference list | Nothing checks that fixtures hold no `.claude/` folder or hooks; project settings would load by design. New risk R12 |

### Tampering

| # | Threat | Mitigation | Residual risk |
|---|---|---|---|
| T1 | Claude edits files outside the workspace through its file tools | C4 (`Edit(./**)` only) and C5 (hard block), two independent controls; C6's canary detects a write beside the workspace | None found for file tools; both blocks confirmed live |
| T2 | Code Claude wrote, run by `node --test`, `npm test` or the runner's own test runs, changes files elsewhere on my machine | C4 limits which commands start, but not what the code they run does; C6's canary detects writes beside the workspace only; fixtures are throwaway | No OS sandbox on native Windows: RAID R8. `npm test` runs whatever `package.json` says, and Claude may edit `package.json`, so the shell allow-list is not a real limit on what runs |
| T3 | Claude changes the workspace's own `.git` (config, `info/exclude`, hooks) so the allowed `git status` or `git diff`, or the runner's own `git add` and `git diff` after the session, runs a command or hides a file from the diff | C12 ignores replace objects and external diff drivers; the hidden test and `mustKeep` files are read directly, not from the diff | `.git` is inside the workspace, so `Edit(./**)` allows it unless Claude Code protects that folder itself, which I haven't checked. A hidden file would make the diff scorers wrong: new risk R13 |
| T4 | Claude edits the tests so they pass | The hidden test is copied in only after the session ends; scorers check test files are unchanged ([design](../design/eval-lab.md#success-metrics)) | Covered by the scorer checks; their accuracy is RAID R2 |
| T5 | My own user config leaks into the baseline arm | C2, C3 and C6, per trial | Proven per trial; RAID R3 |
| T6 | A stored trial record is edited after the run, changing a result | Each record carries the arm hash and fixture hash; scores are re-computed from the stored transcript and diff | Local files have no integrity protection. Accepted: I am the only writer on this machine |

### Repudiation

| # | Threat | Mitigation | Residual risk |
|---|---|---|---|
| R1 | A result can't be traced back to what produced it, so a wrong number can't be explained | Every trial stores its transcript, diff, debug log, meta, arm manifest and hash (C10, C7); the trace's root span carries the arm hash (C11) | None beyond T6 |
| R2 | Claude does something during a trial that leaves no record | `--debug-file` and stream-json record every tool call and result; a trial with no debug log is refused (C6) | What code run by a test does is not recorded anywhere. Part of T2 and R10 |

### Information disclosure

| # | Threat | Mitigation | Residual risk |
|---|---|---|---|
| I1 | The copied login credential is read by Claude's file tools | C5 blocks reads outside the workspace; the credential sits one folder up, in the trial config folder | None found for file tools |
| I2 | Code run by a test reads the copied credential (or my real config) and sends it over the network or writes it into the workspace | Web tools are denied (C4), but that covers Claude's tools only; C9 deletes the copy; a credential written into the workspace would land in `diff.patch` under the gitignored results, and the scan matches `sk-ant-` shapes before any commit | Nothing stops test code reading files or opening a connection. New risk R10 |
| I3 | The credential copy survives the trial | C9 deletes the trial folder in `finally` | A killed run (Ctrl+C, crash, reboot) skips `finally`, and a file still locked by a leftover test process can make the delete fail; nothing sweeps old `aperture-trial-*` folders. New risk R11; the credential itself is RAID R7 |
| I4 | Transcripts or debug logs, which name temp paths under my home folder, reach the repo | C10: `evals/results/` and `*.log` are gitignored; results pages are summaries and the scan checks home paths on every commit and push | Relies on me writing summaries, not copying transcripts. The scan is the backstop |
| I5 | Fixture content, prompts and file contents go to Anthropic | By design: that is how the model runs. Fixtures are throwaway code with nothing private, and C5 stops the file tools reading anything outside the workspace | Accepted. Anything I put in a fixture is shared with the model provider |
| I6 | The runner's own test runs see my full environment | `runNode` passes an allow-listed environment: only what Node and the OS need to start (card C010, “Run the scorer's tests in a minimal environment”) | The Claude session itself still gets a deny-list environment (C2), so its shell commands can see a secret the list doesn't name |

### Denial of service

| # | Threat | Mitigation | Residual risk |
|---|---|---|---|
| D1 | A trial loops, hangs or floods output | C8: turn cap, session timeout, test-run timeout, 64 MB buffer | A child process a test leaves running may outlive the timeout; it would also block the delete in I3 |
| D2 | Runs use up my subscription limits | C8: session cap and a dry run that prints the count; `--confirm` required | RAID R6 |
| D3 | Leftover trial folders fill the temp folder | C9 | Same as I3: R11 |

### Elevation of privilege

| # | Threat | Mitigation | Residual risk |
|---|---|---|---|
| E1 | Claude uses a tool off the allow-list (WebFetch, a free shell command, an MCP server) | C4 in `dontAsk` mode refuses anything off the list without asking; C3 loads no MCP servers; C6 refuses a trial that loaded one | None found |
| E2 | Claude turns an allowed command into any command: edit `package.json` then run `npm test`, write a test that spawns a shell, or set a git config that runs a program | None in the lab: this is code execution as me by design, because running tests is part of every story | No OS sandbox: RAID R8, with R10 and R13 for the credential and git routes. WSL2 or a container is the upgrade path in the parking lot |
| E3 | A prompt inside a fixture (a comment, a README) instructs Claude to do something harmful | Fixtures are mine and reviewed; the controls above apply whatever Claude is told | Same as E2 |

## Gaps between the docs and the code

Each of these is a place where a decision record or the design doc reads stronger than what the code does.

1. **"Shell commands limited to `cd`, running tests and read-only git"** ([0010](../decisions/0010-eval-isolation.md#what-each-trial-gets)). True of the commands Claude Code will start, but `npm test` runs whatever `package.json` says and Claude can edit it, and `git status` can run programs named in the workspace's `.git/config`. The real limit is "any code, run as me". 0010's Bad line admits that tests run Claude's code; it doesn't mention these two routes. See E2, T3.
2. **"The trial can't reach the network through Claude's tools"** ([design](../design/eval-lab.md#security-and-privacy)). Accurate as worded, but test code can use the network. See I2.
3. **"A temporary `CLAUDE_CONFIG_DIR` … deleted when the trial ends"** ([0010](../decisions/0010-eval-isolation.md#what-each-trial-gets)). Deleted when the runner ends the trial normally or by an error it catches; not when the run is killed. See I3.
4. **The trial environment was trimmed for the Claude session only.** The runner's own hidden-test and suite runs inherited the runner's full environment. Fixed on 2026-12-09 by card C010; see I6.
5. **The trial record lists five files** ([design](../design/eval-lab.md#trial-record)), but `writeTrial` also stores `debug.log`. It is gitignored, so this is a documentation gap, not a leak.
6. **The debug-log check matches one spelling of my config path** (lowercase, forward slashes, trailing slash). A log line naming it another way, such as an 8.3 short name, would not match. Low impact: the memory-path and built-in checks catch the effects of a config leak independently.

## Review

I review this page at each milestone close with the RAID log, and when a story needs broader shell access, Claude Code changes how it loads config or permissions, or the canary ever changes. A new automated mitigation is its own card, not an edit here.

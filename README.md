# Aperture

**Does anything I add to Claude Code actually help, compared with plain Claude Code?**

Aperture is a toolkit for building large projects with Claude Code: instructions, skills, hooks and workflows. This repository builds it evidence first. No piece ships until a measurement shows it beats plain Claude Code on a real task.

## Why it is built this way

My previous version built a command line, 17 skills and 14 principles, and never compared any of it with plain Claude Code. Its first real trial stalled at the merge step. The [postmortem](docs/case-study/01-v2-postmortem.md) has the details. This version starts from the measurement.

## The method in three lines

1. Each need is written as a user story with acceptance criteria a script can check.
2. Each story is scored on plain Claude Code first: rung 0 of an [intervention ladder](docs/decisions/0001-user-stories-and-the-intervention-ladder.md).
3. A story gets a heavier intervention (instructions, then skills, then code, then agent workflows) only when the lighter one measurably fails.

## Status

| Milestone | What it proves | State |
|---|---|---|
| M0, skeleton and method | The method, records and eval lab exist and run end to end | Closed 2026-12-09 |
| M1, calibrate | The tasks and scorers measure what they claim, on plain Claude Code | Next |

The full plan, with exit criteria, is in the [roadmap](docs/roadmap.md).

## What this does not show

- **One user.** I build this for myself as a solo developer ([decision 0002](docs/decisions/0002-built-for-one-user-first.md)). It shows the tool works for one person, not that it generalizes.
- **Small samples.** Runs use my Claude subscription, so only large effects can be detected. Many comparisons will end "inconclusive", and the results say so ([decision 0009](docs/decisions/0009-statistics-for-small-eval-runs.md)).
- **One machine.** Everything runs on one Windows developer machine. There is no hosted service.

## Where things are

| Path | What |
|---|---|
| [docs/vision.md](docs/vision.md) | Purpose, the one user, the quality attributes that matter |
| [docs/decisions/](docs/decisions/README.md) | Every significant decision, with options, costs and how it is checked |
| [docs/design/eval-lab.md](docs/design/eval-lab.md) | Design of the eval lab |
| [docs/architecture/](docs/architecture/README.md) | Diagrams and the guide for writing records and diagrams |
| [docs/case-study/](docs/case-study/00-overview.md) | The story of the build, written as it happens |
| [evals/](evals/stories/README.md) | User stories, fixtures and the lab that scores them |

## Running it

Requires Node 24.6 or later (TypeScript runs directly, with no build step).

```sh
npm install
npm run ci:local    # everything CI runs: scan, types, lint (including unused code), tests, docs check, eval dry run
npm run eval:dry    # what an eval run would do, without spending any model calls
```

A real eval run spends Claude subscription usage, so it refuses to start without `--confirm` and a session count under the cap.

## License

[MIT](LICENSE)

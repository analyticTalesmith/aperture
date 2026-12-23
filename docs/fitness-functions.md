# Fitness functions

A fitness function is an automated check that a design decision still holds. Each one here runs in `npm run ci:local` and in CI, so a change that quietly breaks a decision fails on the commit that made it, not months later.

| Check | What it guards | Command | Confirms |
|---|---|---|---|
| Public-safety scan | No private paths, emails, secrets or personal terms in any file or commit message | `npm run scan`, plus git hooks | [0004](decisions/0004-trial-first-public-safe-from-commit-one.md) |
| Type check | Strict TypeScript, no unchecked index access | `npm run typecheck` | [0007](decisions/0007-test-shape.md) (static base) |
| Lint and format | Biome's recommended rules | `npm run lint` | [0007](decisions/0007-test-shape.md) |
| Contamination | No help under `evals/arms/` holds the eval canary, an item prompt or a fixture name; the build profile denies every eval path | `npm test` | [0012](decisions/0012-build-help-blind-to-the-eval.md) |
| Dead code | No unused variables, imports, parameters or private members. Unused exports, files and dependencies are not checked: knip did that until 2026-12-15, when Windows Smart App Control began blocking its native parser, and the stack's own compiler and linter now carry the check | `npm run typecheck` (`noUnusedLocals`, `noUnusedParameters`) and `npm run lint` (Biome's unused rules as errors) | [0001](decisions/0001-user-stories-and-the-intervention-ladder.md) (nothing ships without a use) |
| Lab layers | Statistics and scorers stay pure: no disk or process access | `test/layers.test.ts` | [0015](decisions/0015-keep-the-lab-pure-in-four-layers.md) |
| Statistics | Each formula matches hand-computed values | `evals/lab/analysis/stats.test.ts` | [0014](decisions/0014-compare-arms-per-item.md), superseding [0009](decisions/0009-statistics-for-small-eval-runs.md) |
| Scorers on recorded trials | Each scorer gets known pass and fail cases right, including red-team cases | `npm run eval:dry` | [0001](decisions/0001-user-stories-and-the-intervention-ladder.md) |
| Isolation proof | A contaminated trial is refused | `evals/lab/analysis/analysis.test.ts` | [0010](decisions/0010-eval-isolation.md) |
| Test-run environment | Code Claude wrote never sees my tokens, keys or config paths when the runner tests it | `evals/lab/io/io.test.ts` | [0010](decisions/0010-eval-isolation.md) |
| Session cap | The M1 plan fits in 40 sessions; a run without `--confirm` refuses | `npm run eval:dry`, `evals/lab/io/io.test.ts` | [0006](decisions/0006-evals-run-locally-on-the-subscription.md) |
| No model calls in CI | The workflow never runs `claude` and holds no secrets | Review of `.github/workflows/ci.yml` | [0006](decisions/0006-evals-run-locally-on-the-subscription.md) |
| Decision records | Numbering with no gaps, valid status, required sections in order, a "Bad:" line, a "Do nothing" option, listed in the index | `npm run docs:check` | [Architecture guide](architecture/README.md#decision-records) |
| Links | Every relative link and heading anchor in the docs resolves | `npm run docs:check` | [Writing rules](writing.md) |
| Diagrams | Every diagram has a title, a scope line and a key table | `npm run docs:check` | [0008](decisions/0008-diagram-notation.md) |
| Test reasons | Every kept test file opens with why it exists | `npm run docs:check` | [0007](decisions/0007-test-shape.md) |
| Pinned arms | Every arm names a full model id and an exact Claude Code version with a reviewed built-in list; a trial that ran on anything else is refused | `npm run eval:dry`, `npm test` | [0011](decisions/0011-arm-hashes-and-otel-traces.md) |
| Content-free traces | Each trial's trace holds structure, timing, tokens and verdicts, never prompts, messages or tool input and output | `npm test` | [0011](decisions/0011-arm-hashes-and-otel-traces.md) |

Planned: a check that no product module ships without a linked eval run (M3), and one that flags a definition stated in two living docs (M2).

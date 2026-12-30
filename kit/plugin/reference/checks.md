# Cheap checks first

A check that runs without a model costs nothing per run, gives the same answer every time and never forgets. So for anything a tool can settle, the tool settles it, and review time goes to what only judgment can catch: whether the design fits, whether the card's journeys work, whether a finding matters. This is the governing principle's "prefer a structural check to an instruction" made concrete.

Use this sheet when adopting a repo, when review keeps finding the same kind of problem, or when a decision should stop being re-argued. The project's existing tools win; the names below are common, free choices to suggest, not requirements.

## By review lens

| Lens | What a tool can catch | Common free choices |
|---|---|---|
| Correctness | Type errors, unhandled promises, unreachable code, unused variables | Strict type checking (TypeScript `strict`, mypy or pyright); the linter's correctness rules |
| Dead code | Unused variables, imports, parameters and private members; with a dedicated tool, also unused files, exports and dependencies | Start with what the stack already has: the compiler's or linter's unused-code rules, such as TypeScript's `noUnusedLocals` and `noUnusedParameters` with Biome's or ESLint's unused rules, Ruff's F401 and F841 for Python, the Go compiler with staticcheck, and Rust's `dead_code` warnings. Add a dedicated tool (knip, vulture, cargo-udeps) only where unused exports across files matter and the tool runs on the machine or in CI |
| Architecture and modularity | Imports that cross a boundary a decision set | dependency-cruiser (JavaScript and TypeScript), import-linter (Python) |
| Security patterns (SAST) | Injection, insecure deserialization, unsafe APIs, weak crypto, missing checks | Semgrep Community Edition rules; CodeQL (free for public repositories); eslint-plugin-security (JavaScript); Bandit or Ruff's S rules (Python) |
| Secrets | Keys and tokens in code or history; a leak blocks the merge | gitleaks or trufflehog, before commit and in CI; the host's own secret scanning where offered |
| Dependencies (SCA) | Known vulnerabilities, outdated packages | `npm audit`, pip-audit, govulncheck, cargo audit; OSV-Scanner or Trivy across ecosystems; Renovate or Dependabot for updates |
| Containers and infrastructure as code | Root users, over-broad permissions, exposed ports, vulnerable base images | Hadolint (Dockerfiles); Trivy (images and config); Checkov or tfsec (Terraform, Kubernetes) |
| Running app (DAST) | Missing security headers, weak cookie flags, TLS and CORS mistakes, objects reachable by the wrong user, routes open without sign-in | OWASP ZAP baseline scan on each preview or dev deploy, its full scan on a schedule against isolated environments; Nuclei; Schemathesis for OpenAPI fuzzing; ZAP driven through Playwright for signed-in flows. Never an active scan against production |
| Maintainability | Style, complexity, duplication, deprecated APIs | Biome or ESLint, Ruff, golangci-lint, clippy; complexity limits; jscpd for duplication |
| Model features (evals) | Invalid output shape, wrong tool chosen, limits exceeded, regressions after a prompt or model change | Assertions in the project's own test runner over saved cases; promptfoo or a similar open-source runner. These call a model, so they cost money: run a small set per change ([features that use a model](ai-features.md)) |
| Test strength | Tests that pass whatever the code does | Mutation testing (Stryker for JavaScript, TypeScript and C#; mutmut for Python; PIT for Java; cargo-mutants for Rust), run on the code a change touches: as standard for money, security and core logic, periodically elsewhere |

**Row-level security and tenant isolation** are hard to check statically. The cheap check is a test: a user from one tenant tries to read, change and delete another tenant's rows, and every attempt fails (pgTAP for Postgres policies, or the app's own integration tests).

## How to use it

- **Adopting a repo:** read its files first (package and lock files, `pyproject.toml`, Dockerfiles, infrastructure folders, hosting config, existing workflows) to learn the stack and whether the pipeline is lean or has multiple environments (standard 16). List which lenses already have a check, and recommend the one or two missing checks that would catch the project's likeliest problems, one tool per job so scanners don't duplicate alerts. Static security checks go in the integration gate, a passive dynamic scan in the preview or dev gate (standard 17). Install nothing unasked.
- **A recurring review finding** becomes a lint rule, a boundary rule or a test, so it is caught once by a tool instead of every time by a reviewer.
- **An architecture decision** that can be checked (no imports from the UI into the data layer, no network calls from a pure module) becomes a boundary rule, so the decision holds without anyone remembering it. The same goes for twelve-factor habits a tool can check, such as no configuration or secrets written into the code (standard 14).
- **A check run by hand twice** becomes a script or a pipeline step (standard 16).
- **Review reads the tools' output first** and spends its attention on what they can't see.
- **Keep the set lean.** Every check must earn its run time and its false alarms; a check nobody trusts is worse than none.

## Where checks run

Run fast checks (types, lint, secrets) locally before commit and all of them in CI. These are the first gates of standard 16: while working, and integration before merge. Slower checks (contract, end-to-end, dynamic security scans, performance, migration dry runs) belong to later gates, chosen by what a change can break. Pipelines reach cloud providers through short-lived OpenID Connect (OIDC) tokens, such as GitHub Actions federated with the provider's workload identity, not stored keys; and hosting that offers health-checked revision swaps, traffic splitting and one-command rollback to the previous build makes progressive delivery cheap. Some machines block unsigned native programs (Windows Smart App Control, for example), which takes out many of these tools; prefer a tool's WebAssembly or pure-language build where one exists, and run the rest in CI or a container rather than weakening the machine's protection.

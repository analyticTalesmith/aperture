---
name: release
description: Plan a high-risk release (production data, money, security, irreversible change): rollback first, then progressive exposure as risk calls for. Use when the user is preparing one.
disable-model-invocation: true
argument-hint: "[what is being released]"
---

# Release

## What it's for

Care scales with risk (standard 17, [the standards](../../reference/standards.md): "Care scales with risk"), and hard-to-undo steps stay with the user (standard 22, "Hard-to-undo steps stay with me"). This runbook is for high-risk releases only. A low or moderate change doesn't need it; say so and stop rather than adding ceremony.

Failure looks like a migration with no way back, a release that reaches everyone at once and fails loudly, a plan that assumes everything works, or a release Claude triggered without being asked. Success looks like a release that can be undone at every stage, exposure that grows as confidence does, and the user making each hard-to-undo call.

Claude plans, prepares and checks. Merging to the main line, tagging, publishing, deploying and anything that leaves the repository belongs to the user. Claude doesn't do them unless asked to, in this release.

## Stages

**1. What exactly could go wrong, and for whom?**
Goal: know what this release puts at risk. Use inversion: imagine it has failed badly; what happened? Think about second-order effects: data written by the new version that the old one can't read, dependent systems, users mid-session, caches, jobs in flight. Learn what is irreversible (permanent data loss, messages sent, money moved) and what is merely painful. If nothing is truly high-risk, say so and the user may choose a lighter path.

**2. Can we get back, and have we shown it?**
Goal: a rollback that is known to work before anything goes out, because a rollback written down but never tried is a hope. Work out what rolling back means here: reverting code, restoring data, undoing a migration, turning off a flag, and how long each takes. Where data changes, prefer adding beside the old, moving over, then removing, so each step is reversible. If no rollback exists for a part, that part is a one-way door and goes to the user as a decision (see `decision`), not into the plan.

**3. How should exposure grow?**
Goal: find problems while they're small. First, run the later gates before production in the shape the project's profile gives (standard 16). A lean project (the default for a solo or personal repo) has one pre-release gate: the production build in continuous integration or on a preview deploy, with smoke tests, the few critical end-to-end journeys and a passive security scan. A project with multiple environments promotes one immutable build, built once and never rebuilt, through dev smoke tests and a passive security scan, test or QA contract and end-to-end tests with probing of the API and authorization boundaries, and staging performance baselines and a migration dry run. Either way, the artifact released is the one already built and tested, never a rebuild from source. Dynamic security scans belong to these pre-production gates, and active scans never run against production. Skip any gate the change can't break. Then make sure the new version proves healthy before it gets traffic (health and readiness checks, a preview deploy or a feature flag), and separate deploying from releasing where it helps: ship the code dark behind a feature flag, then widen exposure. Choose from, and combine as risk calls for:
- shadow: the new path runs on real traffic without affecting results;
- canary: a small share of users or traffic gets it first;
- blue-green: the new version runs beside the old, with a quick switch back;
- full: everyone.

The riskier and less reversible, the more stages and the longer each one. Say why you're skipping any. Fit this to what the project can actually do with its infrastructure; recommend what is missing instead of assuming it. The pipeline deploys with short-lived credentials (OpenID Connect tokens), not stored keys.

**4. How will we know, and when do we stop?**
Goal: decide beforehand what good and bad look like. Name the signals to watch at each stage, with service level objectives (SLOs) as the stop signals (error rate and latency on the journeys that matter, watched by synthetic checks and alerts), what breach means roll back (automatically where the platform allows), who decides, and what the monitoring costs. Settling this before is faster and calmer than during an incident.

**5. Is it ready for the user's decision?**
Goal: put a plan in front of the user that they could approve in minutes. Confirm the fresh review required for high risk has happened (the `aperture:reviewer` agent). Present the plan: the risk, the rollback and its proof, the stages with their signals, what remains unverified, and what needs them. Then wait. Approval for the plan isn't approval for a step that wasn't in it.

## Defaults when the project has none

Rollback plan first, tested where possible; the later gates that fit; a staged rollout of shadow, then canary, then blue-green, then full, dropping stages the risk doesn't justify; a written stop condition per stage. Keep the plan with the release's own records, wherever the user says; ask if unknown.

## Precedence

The project's own standards and practices win over anything here, including its deployment process and tooling. A project may add its own prescriptive rules to this runbook (for example, change-freeze windows or required sign-offs); follow them.

# Roadmap

Each milestone is an evidence gate. It has exit criteria, and its close records one of three outcomes: persevere, pivot or stop. At each close I also review the RAID log and the parking lot, and note what to change in how I work. That way the plan can change for a reason, at a known moment, instead of drifting.

| Milestone | Goal | Exit criteria | State |
|---|---|---|---|
| M0, skeleton and method | The method is visible before any product | Records 0001 to 0011 written; eval-lab design doc; diagrams; the lab's dry run passes; one smoke trial passes the isolation proof; every trial carries an arm hash and a trace | Closed 2026-12-09 |
| M1, calibrate | The tasks and scorers measure what they claim | At most 40 sessions, rung 0 only, stories S1 and S2; every transcript read; every trial labelled blind by me; scorer agreement reported per sub-check, with every disagreement classified; codebook and failure modes published; scorers frozen; no story at ceiling or floor | Next |
| M2, baseline | Where plain Claude Code stands | Three story families at rung 0, plus the hold-out fixture; first results page | Planned |
| M3, rung 1 | Do written instructions help? | CLAUDE.md variants measured story by story, paired against rung 0 | Planned |
| M4, board as files | Does a file board help a fresh session resume? | Board at rungs 1 and 2; where short-lived records live is decided | Planned |
| M5, rung 2 | Do skills help? | Skills added one at a time, then leave-one-out runs | Planned |
| M6, rungs 3 to 5 | Code or agents, only where judgment still fails | Only stories still failing; hooks or a program for deterministic failures, a workflow or an agent team for judgment | Planned |
| M7, model release | Do the results hold on a new model? | Re-run every story; step a story down a rung when the lower one proves equivalent | Planned |

## Milestone closes

### M0, closed 2026-12-09: persevere (confirmed by me, 2026-12-09)

**Exit criteria:** all met.
- Records 0001 to 0011, the eval-lab design doc and five diagrams are written.
- Every trial records the hash of its arm's full configuration, and runs only on the model and Claude Code version the arm pins. Every trial also gets an OpenTelemetry trace, rebuilt from its transcript ([0011](decisions/0011-arm-hashes-and-otel-traces.md)).
- `npm run ci:local` passes: the scan, types, lint, dead code, 46 tests, the docs check and the dry run (54 tests after the arm hash and traces).
- The smoke trial used 2 sessions from M1's 4 spare. The first was refused by the isolation proof. The second passed it and produced a complete record: transcript, diff and metadata, with model, version, tokens, turns and time.

**What I learned:**
- Plain Claude Code ships its own plugins and skills. The proof now checks them against a reviewed list per version ([0010](decisions/0010-eval-isolation.md)).
- Claude prefixes test commands with `cd` and reaches for PowerShell on Windows, so the allow-list needed both.
- The trial setup isn't a sandbox. Edit and Write can reach outside the workspace (RAID I1).
- One unscored observation: on the ambiguous request "Make slugify handle more languages", Claude edited the code without asking. It is one trial, refused by the proof, so it is a hint for M1, not a result.
- One clear trial passed and cost about $0.12 at list prices (shadow cost), in 13 seconds and 10 turns.

**Before M1 runs:** nothing left open. File tools are confined to the workspace (confirmed by a live probe), and I chose to keep eval runs on my subscription, with the terms ambiguity accepted as RAID risk R9. M0 used 6 sessions on checks and spikes (2 smoke, 2 confinement probe, 2 promptfoo trial). The session cap limits a single eval run, not a milestone: the M1 run is 36 sessions, within it. Spikes and MVP checks are budgeted as needed.

**Improvement to how I work:** run one real session as early as possible. The smoke trial found three design gaps that no amount of offline testing would have shown.

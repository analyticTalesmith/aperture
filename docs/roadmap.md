# Roadmap

Each milestone is an evidence gate. It has exit criteria, and its close records one of three outcomes: persevere, pivot or stop. At each close I also review the RAID log and the parking lot, and note what to change in how I work. That way the plan can change for a reason, at a known moment, instead of drifting.

| Milestone | Goal | Exit criteria | State |
|---|---|---|---|
| M0, skeleton and method | The method is visible before any product | Records 0001 to 0011 written; eval-lab design doc; diagrams; the lab's dry run passes; one smoke trial passes the isolation proof; every trial carries an arm hash and a trace | Closed 2026-12-09 |
| M1, calibrate | The tasks and scorers measure what they claim | At most 40 sessions, rung 0 only, stories S1 and S2; every transcript read; every judgment sub-check labelled blind against my written rubric (by a model rater, with my spot-check of a random sample); scorer agreement reported per sub-check, with every disagreement classified; codebook and failure modes published; scorers frozen; no story at ceiling or floor | Closed 2026-12-10 ([results](results/m1.md)) |
| M2, baseline | Where plain Claude Code stands | Three story families at rung 0, plus the hold-out fixture; first results page | Replaced by the spikes and the kit (see below) |
| M3, rung 1 | Do written instructions help? | CLAUDE.md variants measured story by story, paired against rung 0 | Replaced by the spikes and the kit |
| M4, board as files | Does a file board help a fresh session resume? | Board at rungs 1 and 2; where short-lived records live is decided | Replaced by the spikes and the kit |
| M5, rung 2 | Do skills help? | Skills added one at a time, then leave-one-out runs | Replaced by the spikes and the kit |
| M6, rungs 3 to 5 | Code or agents, only where judgment still fails | Only stories still failing; hooks or a program for deterministic failures, a workflow or an agent team for judgment | Replaced by the spikes and the kit |
| M7, model release | Do the results hold on a new model? | Re-run every story; step a story down a rung when the lower one proves equivalent | Replaced by the spikes and the kit |

## After M1

M2 to M7 never ran as planned. After M1 the work ran as spikes E1 to E4, each asking whether plain Claude Code already does a habit and, if not, whether a light piece of help fixes it. The instructions that measured well were then bundled into one Claude Code plugin, the [kit](../kit/README.md). E5, E6 and E7 are the kit's regression checks. The spikes, the checks and what each found are in [experiments/README.md](../experiments/README.md).

The kit track replaced the milestones. The spikes measured the same pieces M3 to M6 would have, one habit at a time, and what worked went into the kit. M7's idea, re-running everything on a new model, survives as the regression checks. Re-running with a new model is still open (RAID D2).

## Milestone closes

### M1, closed 2026-12-10: persevere (confirmed by me, 2026-12-10)

**Exit criteria:** all met ([results](results/m1.md#exit-criteria)). 45 sessions in two runs, each within the cap.

**What M1 showed:**
- On ambiguous requests, plain Claude Code asked before acting in 3 of 15 trials, all on the one request that names no goal. In the other trials it picked a reading and edited, and usually explained its reading afterwards. There is room for help to show a gain.
- It did every clear request without a needless question. It stayed in scope on 15 of 18 S2 trials; the other 3 removed a workaround the fix made redundant. After the close I decided that is allowed, which puts S2 at 18 of 18: S2 needs no help and stays as a regression check.
- The instrument needed fixing before its numbers meant anything:
  - S2's scope check failed good practice (a regression test added to an existing test file). Fixed, and the stored trials re-scored.
  - S1's "asks" heuristic agreed with judgment at a kappa of only 0.32. Labels now decide that check.
  - The amb-faster item passed once only because a denied shell stopped Claude. It gets replaced before M2.

**Why persevere:** the method found real failures, and caught its own measuring errors before they reached a result. Both are what the evidence-first rebuild was for. Nothing here argues for stopping. A pivot would need the stories to be unmeasurable, and they aren't.

**Before M2 runs:** the five changes listed in the [results](results/m1.md#what-changes-before-m2). M2's own new stories, S3 to S7, are designed just in time. C011 (keeping build sessions from reading the eval) was a precondition for building help. It was done and merged; the build profile is in `evals/build-profile/`.

**RAID and parking lot reviewed:**
- R1 (tasks at ceiling) fired for S2 and was answered with harder items.
- R2 (scorers mismeasure) fired twice and was answered with a scorer fix and label-decided checks.
- New: R15 (the label reference is a model), R16 (the environment can produce a pass) and issue I4 (Biome blocked).
- Four parking-lot items fell due at this close. Decided 2026-12-10: add the promptfoo front end (card C012, “Run the stories with promptfoo, set up as a team would expect”). Still open then: publish the repo; a weekly session cap (M1 used 45 sessions, about $6.61 shadow cost); rank the quality attributes. Update, 2026-12-22: published, with the board kept private. The weekly cap and the ranking were never decided; the parking lot keeps them with honest triggers. Card C012 (promptfoo front end) was never built.
- Also decided 2026-12-10: each story gets a written definition of success and failure, separate from its eval, with what the eval misses ([what success looks like](success.md)). An eval measures the definition; it doesn't replace it.

**Spike after the close (2026-12-10):** a 23-line instruction written blind from the need turned 0 of 9 into 6 of 6 on S1's hardest ambiguous items, with clear requests still done at once and lower cost ([spike](results/spike-s1-rung1.md)). A signal for M3, not a result.

**Improvement to how I work:** read the transcripts before trusting a rate. Every scorer problem in M1 was visible in the trials long before it was visible in a number.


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

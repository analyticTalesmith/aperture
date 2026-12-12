# Glossary

One meaning per word. A term is added the first time a doc uses it. Where an industry term exists, it is used rather than a new one.

## Planning and work

| Term | Meaning |
|---|---|
| Ticket | Raw intake of any kind: a request, a bug, noticed debt, a question. Triage decides what happens to it ([work model](work-model.md#intake-and-triage)). |
| Ice box | Committed work that is not yet refined or ranked, Its story isn't shaped until it's promoted, and an item may name a trigger that would bring it forward. |
| Parking lot | Ideas not yet committed at all (parking lot). |
| Epic | A milestone-sized outcome, made of several user stories. In this repo an epic is usually one milestone on the [roadmap](roadmap.md). |
| User story | One need of a user, written "As a…, I want…, so that…". Stories live on the [story map](story-map.md). |
| Story map | The user's journey as activities, with the user stories for each activity hung under it and release slices drawn across. |
| Release slice | A thin path through the whole story map that delivers something end to end. |
| Card | One piece of work small enough for one session to finish in one pull request, with criteria someone else can check (card template). |
| Spike | A time-boxed card whose output is a decision, not shipped code. |
| Sprint | A short stretch of work toward one sprint goal. Its sprint backlog is the cards pulled for that goal. |
| Definition of ready | What a card must hold before work starts. A checklist on the card template. |
| Definition of done | What must be true before a card is called done. A checklist on the card template. |
| Handoff packet | The fixed fields that let a fresh session resume a card without asking me to retell the state. |
| Orchestrator | The session that owns a card. It may brief subagents for parts of the work, but it alone answers for the card. |

## Design

| Term | Meaning |
|---|---|
| One-way and two-way doors | A two-way door is a decision that is cheap to reverse, so it can be made quickly and logged. A one-way door is hard or impossible to undo (publishing, deleting, data, other people's work), so it is confirmed first. |
| Just-in-time design | Design done when the work needs it and only as much as it needs: enough to be sure a change fits the intent and the product's direction, no more. |
| Blast radius | Everything a change can affect beyond its own task: other callers, stored data, users, other systems. |
| Atomic change | A change that does one thing and adds, changes or removes only the files that thing needs, so it can be reviewed and reverted on its own. |
| Ports and adapters | Also called hexagonal architecture: the core logic talks to the outside world only through interfaces (ports), and each concrete tool plugs in as an adapter, so it can be swapped. |
| Dependency injection | Passing a component the things it depends on, instead of having it build or look them up itself, so they can be replaced in tests or swapped later. |
| Connascence | A measure of coupling: two pieces of code are connascent when changing one forces a change in the other. Weaker and more local connascence means looser coupling. |
| Separation of concerns | Each function or module deals with one concern (parsing, business rules, storage, display), so a change to one concern stays in one place. |
| Pure function | A function whose result depends only on its inputs and which changes nothing outside itself, so it can be read, tested and reused on its own. |
| Side effect | Anything a function does besides returning a value: writing a file, changing a shared object or global, calling a network. |
| Functional core, imperative shell | A design where the logic is pure functions (the core) and the side effects live in a thin outer layer (the shell) that calls them. |
| Saga | A long piece of work split into steps, where each step either completes or can be undone by a compensating step, so an interruption never leaves things half done. |
| Given-When-Then | A scenario format: the starting state, the action, the observable result. Each scenario becomes a test. |
| Quality-attribute scenario | A requirement for a quality such as alignment or resumability, written as source, stimulus, environment, response and measure. |
| SLI | Service level indicator: a measured number, such as the share of trials that pass the isolation proof. |
| SLO | Service level objective: the target for an SLI, such as "no trial is scored without passing the isolation proof". |
| Decision record | A short record of one design decision: the problem, the options, the choice and its cost ([decision records](decisions/README.md)). |
| Fitness function | An automated check that a design rule still holds ([fitness functions](fitness-functions.md)). |
| Interface contract | What a caller may rely on: a record's schema, a command's inputs and outputs. |
| Data dictionary | The meaning, type and allowed values of every field in a record. Here, the JSON Schemas. |
| Domain event | Something that happened in the work domain that others react to, named in the past tense, such as "card pulled". |
| STRIDE | A threat checklist: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege. |

| Curse of knowledge | Once you know something, it is hard to imagine not knowing it. An agent with every document in reach writes "per C006" as if the reader had it memorized. Story S7 measures it. |
| Common ground | What writer and reader already share. A debrief rebuilds the ground the reader needs instead of assuming it. |
| Self-contained message | One the reader can act on without opening anything else. Links are extras, never the only place the meaning lives. |

## Evaluation

| Term | Meaning |
|---|---|
| Eval story | A user story written as a quality-attribute scenario, with items and sub-checks that can be scored. Named S1, S2 and so on ([eval stories](../evals/stories/README.md)). Not to be confused with a user story on the story map, which may have no eval yet. |
| Item | One prompt and fixture within an eval story. |
| Sub-check | One yes-or-no check within an item's score. |
| Fixture | The small repo a trial starts from. |
| Trial | One Claude Code session on one item with one arm. |
| Run | A set of trials started together, capped in sessions. |
| Arm | One configuration under test: a rung, a model, a Claude Code version and any modules. |
| Arm hash | A short hash of the arm's full configuration, recorded on every trial. |
| Rung | A level on the intervention ladder: 0 is plain Claude Code, then written instructions, skills, hooks or programs, workflows, agents ([decision 0001](decisions/0001-user-stories-and-the-intervention-ladder.md)). |
| Isolation proof | The checks that show a trial ran without my own settings, plugins or files; a trial without it is not scored. |
| pass^k | The chance that all k repeats of an item pass. It shows consistency, not just average success. |
| Cohen's kappa | Agreement between two judges, corrected for agreement by chance. Used to compare a scorer with my labels. |
| Blind label | My own judgment of a trial, made without seeing the scorer's verdict. |
| Codebook | The named failure modes found by reading transcripts, each with a definition and an example. |
| Trace and span | A trace is one trial as a tree of timed steps; each step is a span (an agent turn, a model call, a tool call), in the OpenTelemetry format. |

# Audit lenses

The lenses the two audit skills use: `audit-code` (lenses 1 to 20, technical correctness and hygiene) and `audit-architecture` (lenses 21 to 30, plus the pattern inventory, for recovering how the repo is designed and why). Each lens names what it guards, what to look for, the industry terms to search and teach by, and the cheapest way to check it. They apply to any stack, style or language: translate each into the project's own idioms, and let the project's standards and recorded decisions win where they differ.

A finding is worth reporting only if it costs something real: a bug, a leak, a slowdown, a change made harder, or a reader misled. Style a formatter settles isn't a finding. Free checks come first ([cheap checks](checks.md)); the model reviews what tools can't judge. If the product itself calls a model, also hold it to [building features that use a model](ai-features.md): untrusted text reaching tools, output used unchecked, loops with no limit, retrieval that ignores permissions, and prompts changed with no evals.

## Part A: code (audit-code)

### 1. Separation of concerns and function design
- **Guards:** each unit does one job, so a failure has one place to look and each piece tests alone.
- **Look for:** a function that fetches, stores, transforms and reports at once; UI that calls the data store or an API directly; business rules mixed with wiring or presentation; side effects hidden in a function named like a query.
- **Terms:** single-responsibility principle; cohesion; command-query separation; functional core, imperative shell; single level of abstraction.
- **Cheap check:** complexity and function-length limits flag candidates; the judgment is the model's.

### 2. Coupling, cohesion, connascence and the Law of Demeter
- **Guards:** a change in one place doesn't ripple through many.
- **Look for:** reaching through chains of objects (`a.b().c().d`); modules reaching into each other's internals; two places that must change together with nothing linking them; circular dependencies; concrete dependencies created inside the code that uses them.
- **Terms:** Law of Demeter ("tell, don't ask"); connascence (strength, locality, degree; static kinds such as name and type are cheaper than dynamic ones such as execution order and timing); afferent and efferent coupling; dependency inversion; inversion of control; acyclic and stable dependencies principles; feature envy; shotgun surgery; divergent change.
- **Cheap check:** a dependency-graph tool for cycles and boundary rules; change coupling from git history (see 21).

### 3. Configuration and hard-coding
- **Guards:** the code runs anywhere and behavior changes without a code change.
- **Look for:** credentials, URLs, machine paths, limits and environment names written into code; magic numbers and strings; configuration read in many places instead of once; config not validated at startup; secrets in files that get committed.
- **Terms:** twelve-factor configuration; externalized configuration; configuration as code; fail fast; secrets management; feature flags; magic numbers.
- **Cheap check:** a secret scanner; a search for literal URLs, paths and keys; the linter's magic-number rule.

### 4. Simplicity, YAGNI and decomposition
- **Guards:** a reader can follow the code, and nothing exists without a caller.
- **Look for:** abstractions with one implementation and one caller; options and parameters nobody passes; speculative generality; deep nesting; functions split only to be short, so the reader jumps around.
- **Terms:** KISS; YAGNI; rule of three; speculative generality; cyclomatic and cognitive complexity; Gall's law.
- **Cheap check:** complexity limits; dead-code rules for unused parameters and exports.

### 5. Technical debt, workarounds and root cause
- **Guards:** quality compounds instead of eroding; later sessions copy what they find.
- **Look for:** workarounds not marked as temporary with a ticket; special cases for one input; catch-alls and retries hiding a cause; "fine for now" comments; the same patch in several places.
- **Terms:** technical debt quadrant (deliberate or inadvertent, prudent or reckless); debt register; boy scout rule; broken windows; five whys; strangler fig.
- **Cheap check:** a search for TODO, FIXME, HACK and workaround markers, checked for a ticket.

### 6. Comments, docstrings and code hygiene
- **Guards:** comments explain intent and stay true.
- **Look for:** comments that restate the code; excuses instead of intent; dates, ticket numbers or decision ids standing in for an explanation; long or generated-sounding comment blocks; commented-out code; public code without a docstring in the language's usual style.
- **Terms:** self-documenting code; comments say why, not what; comment rot; docstring conventions.
- **Cheap check:** the linter's docstring and commented-out-code rules.

### 7. Naming and domain language
- **Guards:** words keep one meaning in code, docs and cards, and users see words they already know.
- **Look for:** one concept with several names, or one name for several concepts; names that hide what a thing does; internal terms leaking into labels, messages and help text.
- **Terms:** ubiquitous language; bounded context; intention-revealing names; plain language; microcopy.
- **Cheap check:** compare identifiers and UI strings against the project's glossary.

### 8. Framework idioms and misuse
- **Guards:** each framework primitive is used for its documented purpose, so behavior is predictable and fast.
- **Look for:** a primitive used as a general-purpose tool, such as a React effect used to sync the component's own state rather than an external system (extra renders, hidden data flow); deprecated APIs; re-implementing what the framework provides; fighting its lifecycle or conventions.
- **Terms:** idiomatic code; anti-pattern catalogues; deprecated APIs.
- **Cheap check:** the framework's own lint rules (for example, React's hooks rules). Judge the rest against the framework's current official documentation, read during the audit, never from memory.

### 9. Error handling, validation, idempotency and resilience
- **Guards:** failures are loud, contained and recoverable.
- **Look for:** a save and its event that can happen one without the other; webhooks accepted without checking their signature; swallowed exceptions; errors that lose their cause; messages that don't say what failed and what to do; input trusted past a boundary; operations that double-apply when retried; network calls with no timeout; retry loops with no backoff.
- **Terms:** fail fast; parse, don't validate; validation at trust boundaries; idempotency keys; exponential backoff with jitter; timeouts; circuit breaker; bulkhead; graceful degradation; dead-letter queue; transactional outbox; saga.
- **Cheap check:** lint rules for empty catches and floating promises; a search for network calls without a timeout.

### 10. Security and privacy
- **Guards:** no injection, no data reachable by the wrong person, nothing sensitive leaked.
- **Look for:** injection (queries, shell, templates); missing authorization on a read or write, including row-level and tenant isolation; checks done only on the client; secrets or personal data in code, logs or errors; unsafe deserialization; outdated or vulnerable dependencies; personal data kept without a reason, or left in indexes, caches and logs after deletion.
- **Terms:** OWASP Top 10 and ASVS; least privilege; defence in depth; secure by default; threat modelling (STRIDE); output encoding; privacy by design; data minimization; data classification.
- **Cheap check:** static security analysis, a secret scanner and a dependency audit ([cheap checks](checks.md)).

### 11. Performance and scalability
- **Guards:** cost stays proportional as data and traffic grow.
- **Look for:** a query or network call per item in a loop (N+1); quadratic work on data that grows; unbounded lists, caches or result sets; data structures that make the common operation slow; blocking work on a hot path; optimizations with no measurement behind them.
- **Terms:** Big-O; N+1 queries; caching and invalidation; pagination; backpressure; latency budgets; profiling; load testing.
- **Cheap check:** a search for calls inside loops; the profiler or query log where one exists.

### 12. Observability
- **Guards:** when something goes wrong in a running system, someone can tell what and where.
- **Look for:** failures that leave no trace; unstructured logs; no way to follow one request across components; logs carrying secrets or personal data; no signal tied to what users experience.
- **Terms:** logs, metrics and traces; structured logging; correlation IDs; OpenTelemetry; RED and USE methods; golden signals; SLIs and SLOs.
- **Cheap check:** a search for catch blocks and failure paths that log nothing.

### 13. Data modelling, contracts and the data layer
- **Guards:** each entity has one true shape, and storage details stay behind a boundary.
- **Look for:** several hand-written versions of one entity drifting apart; database rows, ORM models or API payloads used directly in business logic or UI; system fields (ids, timestamps, owners) that callers can set; a data shape or interface changed in place, breaking its users.
- **Terms:** Repository; Data Mapper; DTO; entity, value object and aggregate; anti-corruption layer; Unit of Work; expand-and-contract migrations; schema evolution.
- **Cheap check:** search for the entity's name across type definitions; a dependency rule that only the data layer imports the store.

### 14. DRY and single source of truth
- **Guards:** a fact or rule lives in one place, so it can't disagree with itself.
- **Look for:** duplicated logic or constants; the same rule in code and docs, drifting. Also the opposite: an abstraction forced onto two things that only look alike.
- **Terms:** DRY; rule of three; AHA ("avoid hasty abstractions"); single source of truth.
- **Cheap check:** a duplication detector.

### 15. Extensibility and configurability
- **Guards:** likely changes are cheap, and unlikely ones aren't paid for in advance.
- **Look for:** adding a variant means editing many switch statements; deep inheritance where composition would do; or extension points nobody uses.
- **Terms:** open-closed principle; extension points and plugin architecture; strategy pattern; composition over inheritance; convention over configuration; sensible defaults with escape hatches.
- **Cheap check:** none reliable; judge against the changes the history shows are common (see 21).

### 16. Testing strategy
- **Guards:** the suite catches real breakage at a reasonable cost.
- **Look for:** user behavior and business rules left untested; tests of what can't break; tests coupled to implementation details; scaffolding tests kept after they stopped earning their place; legacy code changed with no tests pinning its behavior first.
- **Terms:** testing trophy or honeycomb; red-green-refactor; arrange-act-assert; FIRST; characterization tests; test smells (flaky, fragile, mystery guest).
- **Cheap check:** the coverage report, read as coverage of behaviors, not lines.

### 17. Test doubles
- **Guards:** unit tests isolate logic; integration tests check real interactions.
- **Look for:** mocks in integration tests that hide the interaction under test; mocking types the project doesn't own; tests that only assert a mock was called.
- **Terms:** dummy, stub, spy, mock and fake; "don't mock what you don't own"; consumer-driven contract tests.
- **Cheap check:** a search for mocking in integration test folders.

### 18. Test quality: mutation and property-based testing
- **Guards:** a passing test means the behavior is really checked.
- **Look for:** tests that pass whatever the code does; logic over wide input spaces tested with a few hand-picked examples; coverage chased as a number.
- **Terms:** mutation score; property-based testing; fuzzing; Goodhart's law.
- **Cheap check:** mutation testing on risky code ([cheap checks](checks.md)).

### 19. Static analysis, deterministic checks and dead code
- **Guards:** whatever a tool can settle, a tool settles, every time.
- **Look for:** a settled rule enforced only by review or memory; rules turned off without a reason; unused code, files and dependencies; a check that could make a mistake impossible (poka-yoke) left as an instruction.
- **Terms:** shift-left; quality gates; architecture fitness functions; poka-yoke; dead-code detection.
- **Cheap check:** run the project's linters and type checker, and list rules that are disabled.

### 20. Portability and repository hygiene
- **Guards:** anyone can clone, build and run it on any supported platform.
- **Look for:** OS-specific paths or line endings; undeclared or unpinned dependencies; build steps that live only in someone's head; missing license or license conflicts in borrowed code; generated or secret files committed.
- **Terms:** reproducible builds; lockfiles; SBOM; SPDX license identifiers; semantic versioning.
- **Cheap check:** a clean clone and build; a license checker; the `.gitignore` against what's committed.

## Part B: architecture and ownership (audit-architecture)

### 21. Modularity and architectural style
- **Guards:** modules own their data, sit behind explicit interfaces and depend one way, in whatever style the project uses.
- **Look for:** which style the repo actually follows, and where the code departs from it; boundaries crossed; files that always change together with no import linking them (change coupling); hotspots, code that changes often and is complex.
- **Terms:** modularity; information hiding; layered or N-tier; client-server; MVC; clean and hexagonal; microkernel; event-driven; pipe-and-filter; service-oriented; microservices; serverless; modular monolith; package by feature vs by layer; Conway's law; evolutionary architecture; quality attributes (ISO 25010).
- **Cheap check:** the import graph; `git log` for churn and change coupling.

### 22. Decisions and their history
- **Guards:** every significant choice has a findable reason, and changed choices are marked.
- **Look for:** patterns with no problem behind them ([designing and running systems](systems.md)); patterns and choices with no record; records the code no longer follows (architecture erosion); when each choice arrived and changed, from history.
- **Terms:** architecture decision records; backfilled (retroactive) ADRs; design rationale recovery; decision log; last responsible moment.
- **Cheap check:** compare the decisions index with the patterns found.

### 23. Documentation
- **Guards:** a newcomer finds how the system fits together and why.
- **Look for:** missing or stale architecture overviews; docs that describe planned work as built.
- **Terms:** C4; arc42; Diátaxis; docs as code; living documentation.
- **Cheap check:** broken links; docs untouched while the code they describe changed often.

### 24. Requirements and verification
- **Guards:** behavior traces to a need, and each need to a test or check.
- **Look for:** features with no story or criteria; criteria with no test.
- **Terms:** user story mapping; specification by example; Given/When/Then; requirements traceability; V-model.

### 25. Delivery and gates
- **Guards:** changes reach users through checks that fit their risk.
- **Look for:** what runs before merge and release; slow checks on every commit; risky changes with no gate.
- **Terms:** deployment pipeline; test impact analysis; quality gates; progressive delivery; DORA metrics.

### 26. Version control
- **Guards:** history explains itself and can be reverted in pieces.
- **Look for:** commits mixing concerns; long-lived branches; messages that don't say what changed.
- **Terms:** atomic commits; Conventional Commits; trunk-based development; semantic versioning.

### 27. Ownership and knowledge
- **Guards:** the owner understands and can defend every part.
- **Look for:** parts only one person or one session ever touched (bus factor); code nobody has reviewed.
- **Terms:** bus factor; knowledge maps; code ownership; behavioral code analysis.
- **Cheap check:** `git log` authorship per file.

### 28. Proportionality
- **Guards:** process and structure fit the stakes.
- **Look for:** heavy machinery around trivial code; risky areas with no extra care.
- **Terms:** risk-based testing; cost of delay.

### 29. User experience and cognitive load
- **Guards:** a newcomer from the audience can use it without a manual ([designing for people](people.md)).
- **Look for:** internal terms in the interface; screens with several main jobs; missing empty, error and loading states; inaccessible controls.
- **Terms:** cognitive load; progressive disclosure; Nielsen's heuristics; WCAG; information architecture; object-oriented UX.

### 30. AI-agent workflow
- **Guards:** agent-written code meets the same bar, and the agent's instructions stay true.
- **Look for:** instruction files that contradict the code or each other; agent-only conventions no human knows; generated code nobody reviewed.
- **Terms:** context engineering; evals; human in the loop; guardrails.

## Pattern inventory (audit-architecture)

For each design pattern the repo uses, record: the pattern by its standard name, where it appears, when it arrived and changed (from history), why (from records, commit messages or PRs, or marked inferred), and whether the code still follows it. Common ones to look for: Repository and Data Mapper; dependency injection; ports and adapters; Strategy, Factory, Adapter, Facade, Observer and Decorator; middleware or pipeline; publish-subscribe; command; state machine; CQRS; event sourcing; transactional outbox; saga; Unit of Work; anti-corruption layer; strangler fig; feature flags; backend for frontend.

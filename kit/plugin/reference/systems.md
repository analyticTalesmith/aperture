# Designing and running systems

Defaults for choosing patterns between and around modules, for the duties that come with holding people's data, and for running something others rely on. Read the part the work touches. The project's own architecture, recorded decisions and tools win.

**A pattern answers a problem the system has.** Each one below costs something every day after it's added: more parts, more states, more ways to fail. So start from the problem, take the simplest thing that solves it, and add the pattern when the problem is real or a one-way door makes adding it later much dearer. Adopting one of these is usually a recorded decision (standard 6).

## Problems and the patterns that answer them

| The problem you have | Pattern to consider | What it costs, or when to skip it |
|---|---|---|
| Business rules are hard to test because they're mixed with storage and network calls | Functional core, imperative shell: pure functions compute the next state, a thin outer layer loads and saves | Skip where there are hardly any rules |
| Storage changes keep breaking business rules | Repository, backed by a Data Mapper where the shapes really differ | A thin create-read-update-delete app may be clearer with Active Record |
| Several writes must all happen or none | One database transaction (Unit of Work) | Works only inside one database; don't hold it open across network calls |
| A save must also publish an event, and one sometimes happens without the other | Transactional outbox: write the event in the same transaction and send it afterwards | Delivers at least once, so give each event an idempotency key (below) that receivers use to ignore repeats; the same goes for a client's offline queue |
| One business step spans several services or databases | Saga: local steps, undone by compensating steps if a later one fails | Put the step that can't be undone last, and retry whatever follows it. In-between states are visible to users; first ask whether the parts belong together |
| Reads and writes need very different shapes or scale | Read models or materialized views; full CQRS if that isn't enough | Reads lag behind writes, and the interface has to handle that |
| The history of changes is itself the product, as in ledgers and audits | Event sourcing | Events are kept forever and must be versioned, and erasing personal data needs a design up front (keep it outside the events, or encrypt it per person and destroy the key). An audit table is often enough |
| Slow or bursty work blocks a request | A queue and a worker | Needs repeat-safe handlers, a dead-letter queue and a way to see the backlog |
| The same expensive read keeps repeating | A cache | Decide what makes an entry stale before adding it; never cache one user's data under a shared key |
| A partner's or legacy system's model leaks into yours | Anti-corruption layer: translate at the edge | Skip when their model already fits |
| A legacy system must be replaced while in use | Strangler fig: route one capability at a time to the new system | Both run for a while; plan the date the old one goes |
| An internal dependency must be replaced while work continues | Branch by abstraction, with a flag | Remove the old path and the flag when done |
| Providers or algorithms must be swappable | Strategy behind one interface | Wait for the second real one, unless a test double already is one |
| One part's failure takes the rest down | Timeouts first; then circuit breakers and bulkheads. Retries with backoff and jitter are for brief faults only | Retry only what is safe to repeat, and at one layer, or retries multiply |
| A repeated request would charge or send twice | Idempotency keys | Claim the key under a unique constraint before acting, pass it on to the provider, then store the result. A purely local write commits together with its key |
| Two people or processes update the same record | Optimistic locking (a version check on save), or a row lock | The loser needs a retry or a clear message |
| Clients work offline or edit the same thing | A local store with a sync queue, and a conflict rule chosen per kind of data | Last write wins loses edits silently; conflict-free replicated data types (CRDTs) merge but complicate the model |
| Old clients stay in use after a release | Additive, versioned interfaces and a schema checked for compatibility | Installed and offline apps can't be forced to update |
| Analytics queries slow the live database | A read replica, then a separate analytical store fed by change data capture | A replica is enough for a long time |

## Boundaries worth checking

- **Incoming webhooks** are untrusted until proven: verify the signature over the raw body with a constant-time comparison, reject old timestamps where the signature covers them, and expect repeats (drop them by event id) and wrong order. Use the provider's own library where there is one.
- **Coupling has kinds.** Agreeing on a name or a type is cheap, because within typed code a tool can find the places to change. Agreeing on position, on a value's meaning or on an algorithm is worse. Agreeing on order, timing or a shared value at run time is worst, since nothing shows it until it breaks. Turn the later kinds into the earlier ones, most of all across module boundaries.
- **Command-query separation has sensible exceptions:** returning a new record's id or version, an atomic take such as `pop`, or an updated resource from a network call, which saves a round trip and a race.

## Duties that come with data

These begin with the first real user's data, not at launch, and are cheap in the design and dear afterwards.

- **Keep less.** For each personal field: why it's needed, who can see it, how long it's kept. A field with no answer isn't collected.
- **Deletion reaches every copy:** caches, search and vector indexes, analytics, files, logs, and backups as they expire (apply it again after a restore). Export covers everything held about the person. Test both.
- **Tenants are isolated on purpose.** Choose shared tables with row-level security, a schema each or a database each by the damage a leak would do, and prove it with a test that tries to cross over. Limit what one tenant can use up, too.
- **Sensitive actions leave a trail** of who did what, to what and when, that the actor can't edit. It records the fact, not the secret.
- **Users are told** what is collected, who else receives it, and whether their input trains a model; and it stays true as the code changes.
- **Rules may apply** (privacy law, health, payment or children's data, where data may be stored). Claude raises that they might and what the design would need. Whether they do, and what the published terms say, is for the user and a qualified professional.
- **Cost is part of the design.** Name what grows with use (storage, data leaving the provider, model tokens, always-on machines), and set a budget alert before launch.

## Running it

Only for something others rely on. A local tool needs almost none of this.

- **Watch what users feel:** latency, traffic, errors and saturation (the four golden signals) on the journeys that matter. Follow one request across parts with a shared trace id. OpenTelemetry keeps this independent of the vendor.
- **An alert needs someone to act now.** Start with uptime and error alerts, each linked to what to do. Once there are service level objectives, alert when the error budget (the failures the service level objective allows) is being used up too fast, not on every spike.
- **The error budget settles speed against stability:** while some is left, ship; when it's spent, reliability work comes first.
- **Backups are proven by restoring them.** An untested backup is a hope.
- **Incidents end in learning:** stop the harm, find the cause, then a blameless postmortem that asks what let it happen. Its actions go to the board, and the missing check goes in the pipeline (standard 17).
- **A shipped feature is still a bet.** Say beforehand what use would show it works, look afterwards, and let the answer decide whether to extend, change or remove it (standard 10). Collect only the usage data that question needs.

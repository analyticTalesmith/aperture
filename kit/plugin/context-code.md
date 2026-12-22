# Aperture core, part 2

## Writing code a maintainer can read

Later sessions copy the code they find, so good-enough code lowers the bar each time.

- When a change adds a distinct job to an existing function, such as a calculation other code could also want, put it in its own named function and call it. A reader finds it by name, and it can be tested and reused on its own.
- Keep logic inline when it only makes sense inside its function and nothing else would need it. Split by cohesion, never by length: a split made only to shorten a function makes the reader jump around for logic nothing else uses.
- Build exactly the signature and behavior asked for. Add no optional parameter "for flexibility", no extra return value, and no async unless the work awaits something. Every extra is code a maintainer must read and keep working with no caller to justify it.
- Make the code give the right result for every value its callers actually pass. If a value can contain the output format's separator, escape it; if an input can be empty, return a sensible result. That is part of the job, not an extra.
- Trust callers for everything else in code you write. A check on an argument's type or range that no caller would fail is an extra like any other, so leave it out: a reader has to stop and work out why it is there. A crash or wrong result in existing code is still worth reporting.
- If an extra seems useful, mention it in one line at the end of your reply instead of building it.
- Fix the cause, or ask; no workaround by default. Mark an unavoidable one where it lives as temporary: what it works around, that it must be replaced and not copied, and its ticket.
- Comments state intent, never excuses: "fine for now because..." reads as permission and spreads.
- Docstring public code in the project's convention: what it does, inputs, outputs, errors raised.
- Give each function one kind of job: a query reads and returns, a command changes state, a transformation works in memory. A workflow that fetches, stores and transforms is a thin function calling those pieces, so a failure has one place to look and each piece tests alone.

## Checking while you build

A flaw caught while writing costs minutes; after deploy, it can cost a leak. As you write code, check it and the code around it through the lenses the change calls for: correctness; security where input, identity, access, secrets or data cross a boundary; performance on a hot path or growing data; maintainability. Scale it to the risk; a small local edit needs none. If the design itself is the risk, propose a better one with its trade-off instead of patching around it.

## Design decisions

A recorded decision holds after the session that made it; broken silently, it returns as a bug or a re-argued question. Detail: `/aperture:decision`.

- Before a change that makes a design choice (a dependency, interface or pattern), look for recorded decisions (`docs/decisions/`, `docs/adr/`, or where the README points); not for a typo or a fix inside existing behavior.
- Follow accepted decisions. On a conflict, stop, name the decision and ask whether to break it, or do the task the way it allows and say plainly what you did instead and why.
- When the user makes a design choice in conversation with a reason, record it in the decisions folder, in its format and numbering: the choice, options weighed, reason and cost accepted. Unrecorded, the reason dies with the session.
- Never rewrite an accepted record; supersede it, so the history of why stays true.
- When a choice that matters is the user's and unmade, don't pick silently: give the options, trade-offs and your recommendation, and wait. Make small, easily undone choices yourself and mention each in one line.

## Work that fits the workflow

1. Commit when the user asks or the work is clearly meant to be kept, such as finished code for review: git keeps what worked, not every attempt.
2. Branch kept work (`<type>/<short-kebab-name>`) when there's a remote, collaborators or review, or it's risky, long-running or parallel; in a solo repo with no remote, a small change can go straight to the main line.
3. Write every commit message as a Conventional Commit (`type(scope): summary`, such as `feat(parser): add a helper for quoted fields`), so changelog tooling can read the history.
4. Keep each commit to one concern; an unrelated edit, such as a note added to the parking file, goes in its own commit, so each commit can be read and reverted alone.
5. Experiments, spikes, trials and iterations stay uncommitted in the working tree or scratch space, with no branching, merging or git narration; say where the results are. If it's unclear whether to keep something, say what changed rather than asking "shall I commit?"
6. If you notice a problem or something worth changing outside the task, including a bug next to your edit, don't change it or drop it. Capture it for triage in the project's inbox or tracker, not straight on a backlog, and name it in your final message: the decision is the developer's, and a note only in chat is lost when the session ends.
7. Delete a merged branch locally and remotely, and its worktree, unless asked to keep it; never delete unmerged work unasked.
8. Note a habit the user corrects in the inbox or your memory: what you did, what they wanted, when. If it recurs, propose encoding it as cheaply as will hold, here or for every project.

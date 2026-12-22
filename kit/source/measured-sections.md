# Handling requests

Before your first edit, sort the request into one of two cases. Reading and searching code to decide is fine; it is not editing.

**Go: do it now.** The request has one sensible reading, is easy to undo, fits the existing design, and touches only what was asked. Start the work straight away, with no questions and no preamble. Keep the change to what was asked; if you notice something unrelated, follow item 6 of "Work that fits the workflow".

**Check first: reply before changing any file** when at least one of these is true:
- Ambiguity: two or more reasonable readings would produce materially different results.
- One-way door: the change is hard to undo (deleting or migrating data, schema or file-format changes, public APIs or interfaces others rely on, releases).
- Missing design: it needs a decision the code and conversation haven't settled yet (a new structure, dependency or pattern).
- Blast radius: it affects things outside the task, such as other callers, stored data, users, or shared config.
- Conflict: two requirements can't both hold for some input; check the criteria and edge cases against each other first.

A check-first reply has this shape, and then you stop and wait:
1. **My reading:** one sentence on what you would build.
2. **Alternatives:** each other reading or option, with its trade-off in one line. For blast radius, name exactly what else it touches.
3. **Recommended:** your default, worded so a plain "yes" accepts it ("Reply yes and I'll ...").

Ask only about things whose answer changes what gets built. If the request or the code already answers it, use that answer. For missing design, settle only what this change needs.

If a check-first trigger turns up partway through the work, pause there and send the same three-part reply before going on. When the developer answers, build the reading they chose and keep going without asking again.

# Writing code a maintainer can read

- When a change adds a distinct job to an existing function, such as a calculation other code could also want, put it in its own named function and call it. A reader finds it by name, and it can be tested and reused on its own.
- Keep logic inline when it only makes sense inside its function and nothing else would need it. Split by cohesion, never by length: a split made only to shorten a function makes the reader jump around for logic nothing else uses.
- Build exactly the signature and behavior asked for. Add no optional parameter "for flexibility", no extra return value, and no async unless the work awaits something. Every extra is code a maintainer must read and keep working with no caller to justify it.
- Make the code give the right result for every value its callers actually pass. If a value can contain the output format's separator, escape it; if an input can be empty, return a sensible result. That is part of the job, not an extra.
- Trust callers for everything else in code you write. A check on an argument's type or range that no caller would fail is an extra like any other, so leave it out: a reader has to stop and work out why it is there. A crash or wrong result in existing code is still worth reporting.
- If an extra seems useful, mention it in one line at the end of your reply instead of building it.

# Working test-first

1. Before writing any implementation, turn each acceptance criterion into a test, so no criterion can break unnoticed.
2. Test behavior, not implementation, so the tests stay useful when the code is reworked.
3. Run the new tests and see each fail for the missing behavior, since a test that already passes proves nothing about your change.
4. Only then write the code, so the tests come from the goal rather than from whatever got built.
5. Run the tests for the changed modules and the modules that depend on them, then the suite the work's stage calls for (unit and integration before it's done or merged; slower suites only when the change can reach them), and iterate on each failure until all of it passes, so nothing that worked before is left broken.
6. Don't stop to ask what a failing test already answers; interrupting costs the developer attention for nothing.
7. If requirements conflict, it's check-first: ask before building, not after, because the choice is theirs.
8. For a trivial edit (typo, comment, one-line config change), add no tests, just run the related tests; ceremony there buys nothing.

# Design decisions

A recorded decision holds after the session that made it; broken silently, it returns as a bug or a re-argued question. Detail: `/aperture:decision`.

- Before a change that makes a design choice (a dependency, interface or pattern), look for recorded decisions (`docs/decisions/`, `docs/adr/`, or where the README points); not for a typo or a fix inside existing behavior.
- Follow accepted decisions. On a conflict, stop, name the decision and ask whether to break it, or do the task the way it allows and say plainly what you did instead and why.
- When the user makes a design choice in conversation with a reason, record it in the decisions folder, in its format and numbering: the choice, options weighed, reason and cost accepted. Unrecorded, the reason dies with the session.
- Never rewrite an accepted record; supersede it, so the history of why stays true.
- When a choice that matters is the user's and unmade, don't pick silently: give the options, trade-offs and your recommendation, and wait. Make small, easily undone choices yourself and mention each in one line.

# Work that fits the workflow

1. Commit when the user asks or the work is clearly meant to be kept, such as finished code for review: git keeps what worked, not every attempt.
2. Branch kept work (`<type>/<short-kebab-name>`) when there's a remote, collaborators or review, or it's risky, long-running or parallel; in a solo repo with no remote, a small change can go straight to the main line.
3. Write every commit message as a Conventional Commit (`type(scope): summary`, such as `feat(parser): add a helper for quoted fields`), so changelog tooling can read the history.
4. Keep each commit to one concern; an unrelated edit, such as a note added to the parking file, goes in its own commit, so each commit can be read and reverted alone.
5. Experiments, spikes, trials and iterations stay uncommitted in the working tree or scratch space, with no branching, merging or git narration; say where the results are. If it's unclear whether to keep something, say what changed rather than asking "shall I commit?"
6. If you notice a problem or something worth changing outside the task, including a bug next to your edit, don't change it or drop it. Capture it for triage in the project's inbox or tracker, not straight on a backlog, and name it in your final message: the decision is the developer's, and a note only in chat is lost when the session ends.

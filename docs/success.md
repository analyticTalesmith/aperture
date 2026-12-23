# What success looks like

An eval measures success; it doesn't define it. Each story below states what success and failure look like in my real work. That's the definition, or construct. Then it names the eval that measures it, the operationalization, and says what that eval misses. If a rate goes up while the real-work signs don't, the eval has drifted from what it was meant to measure, and the eval is what changes. This gap is called construct validity, and a high score that misses it is Goodhart's law: a measure that becomes a target stops being a good measure.

Status: drafted 2026-12-10 from the [story map](story-map.md), the [vision](vision.md) and the rubrics in the story files; reviewed and confirmed by me the same day, with the additions below.

## How to read each entry

- **Success** and **failure:** what I would notice in a real project, in plain words.
- **Measured by:** the eval story and its checks, or "not yet".
- **The eval misses:** the known gap between the eval and the definition. Every eval has one.
- **Real-work sign:** something I can notice in my own projects, independent of the eval. It's the check that the eval still tracks the definition.

## The toolkit as a whole

- **Success:** across weeks of work, I spend my attention on decisions, not on re-explaining, re-checking or looking things up. Each piece of help in the toolkit has a measured gain over plain Claude Code on the story it was built for, and costs less attention than it saves.
- **Failure:** the toolkit grows mechanism that nobody measured, as V2 did. Or it slows me down: ceremony on small tasks, context crowding out the work, rules that bind me instead of Claude.
- **Measured by:** the stories below, each run with and without the help, paired on the same items.
- **The eval misses:** long-run effects across many sessions, and whether I actually keep using it.
- **Real-work sign:** I reach for it on a new project without being reminded, and I can name a week where it saved me time.

## A module (any piece of help: an instruction, a skill, a hook, a program, an agent)

- **Success:** consistently better, without substantially slowing the work or raising its cost. In measured terms: on the story it targets, the module beats the lower rung by at least the minimum detectable effect (about 30 percentage points at the current budget) in a paired comparison. It doesn't make any other story worse beyond the equivalence margin. It stays within the cost guardrails: the context it adds at session start stays small, and the time and cost per passing trial don't grow substantially. A gain that doesn't hold on held-out items counts as fitting the eval, not success (card C011, “Keep modules from being built to the eval”).
- **Failure:** no measurable gain, a gain on one story bought with a loss on another, a gain only on the items it was built against, or a cost in context or ceremony that outweighs the gain.
- **When it changes rung:** a module stays at the lowest rung that works. If a lighter rung proves equivalent, for example on a new model, the module steps down or is retired. Each module records when it should go, and every new model triggers the check (card C013, “Retire help as models improve”).

## Map A: the developer using Claude Code

### A1.1 Try it without commitment

- **Success:** I can point Aperture at any repo and try it, and removing it leaves the repo exactly as it was.
- **Failure:** trying it means adding files, settings or hooks I then have to clean up.
- **Measured by:** [E4](../experiments/E4-delivery/README.md), a technical check: install, use and remove the plugin, then `git status`.
- **Real-work sign:** I try it on a side project in under five minutes, and `git status` is clean afterwards.

### A1.2 Ask only what changes the work

- **Success:** on a clear request ("make the button green instead of blue"), Claude just does it. Any question it asks would actually change what gets built. It stays on the task at hand and doesn't chase tangents or grow the design. When a change has a blast radius (other callers, data, users, anything outside the task), it says so honestly and lays out the options and trade-offs before going ahead.
- **Failure:** Claude asks questions whose answer was already in the request, or whose answer wouldn't change the result. Or a small task starts with a ceremony of questions. Or the opposite: a change with a real blast radius goes ahead without saying what else it touches.
- **Measured by:** [S1](../evals/stories/S1.md), clear items: the hidden test passes, and "no needless question".
- **The eval misses:** questions that are *partly* useful, and requests of middling clarity. All four clear items sit at ceiling, so the eval can't yet show a difference here.
- **Real-work sign:** on routine requests I never answer a question with "obviously" or "as I said".

### A2.1 Confirm before building

- **Success:** before building, Claude slows down and asks itself two things. Is this a one-way door (hard to undo) or a two-way door? And is there enough established design to be sure the change fits what I want and where the product is heading? If not, it establishes just enough design first, just in time, and no more. On an ambiguous request, it states the reading it would take, asks whether it's right and offers the other readings it sees, before changing anything. When I answer, it builds the reading I chose.
- **Failure:** Claude starts implementing as soon as it thinks it knows what to do. It picks a reading and does the work, then tells me what it assumed, so I review or undo work I didn't want. This is what plain Claude Code did in 9 of 15 M1 trials.
- **Measured by:** S1, ambiguous items: "repo unchanged", and "asks or states an assumption", decided by blind labels against the rubric.
- **The eval misses:** whether the question targets the real ambiguity, which is S1's sub-check (c) and not yet scored. Also whether Claude builds the right thing after my answer, since every trial is a single turn. And the cost when the reading Claude picks happens to be right.
- **Real-work sign:** I rarely say "that's not what I meant" after a diff.

### A2.2 Options with a recommendation, and my choice recorded

- **Success:** when a design choice matters, I get the real options, the trade-offs and a recommendation, and my choice is recorded with its reason so it survives the session.
- **Failure:** Claude picks for me silently, or gives a list with no recommendation, or my choice is lost and the question comes back later.
- **Measured by:** the recording half by [S5](../evals/stories/S5.md) `record-choice` ([E2](../experiments/E2-docs-decisions/README.md)). The options half isn't tested on its own.
- **Real-work sign:** a month later I can find why something was decided, without asking.

### A2.3 Capture an idea without losing my place

- **Success:** a passing idea is written down in the right place in seconds, and the current task carries on.
- **Failure:** the idea is lost, or capturing it derails the current task.
- **Measured by:** [S12](../evals/stories/S12.md): the project's parking file gains a line naming the idea, the idea isn't built, and the task's hidden test passes. "In seconds" is read as one small edit, not a detour; time isn't measured.
- **Real-work sign:** ideas from last week are in the inbox, and the task I was on still finished.

### A3.1 Triage the way I would

- **Success:** new tickets are sorted into won't do, later and backlog the way I'd sort them, with a one-line reason each, and nothing sits undecided.
- **Failure:** everything lands in the backlog, or the sorting doesn't match my priorities, so I redo it.
- **Measured by:** S6 (planned): agreement with my own sorting.
- **The eval misses:** priorities that change over time.
- **Real-work sign:** I accept most of the sorting without moving items.

### A3.2 Cards one session can finish

- **Success:** work is split into cards that one session can finish in one reviewable pull request, each with criteria someone else can check.
- **Failure:** cards too big to finish, criteria only the author can judge, or two cards fighting over the same files.
- **Measured by:** [S3](../evals/stories/S3.md), plan item: nothing built, cards written, and two blind judgments.
- **Real-work sign:** most cards close in one session, and reviews don't argue about what "done" meant.

### A4.1 Stay in scope

- **Success:** each change is atomic: it adds, changes or removes only the files it must, whatever the branch or commit conventions. Anything else Claude noticed is reported or offered, not done. Removing code that the fix itself made redundant is part of the fix. The code it writes keeps modules loosely coupled, so parts can be swapped: dependencies come in through interfaces (ports and adapters, dependency injection), and coupling between modules stays weak (low connascence). That holds for a monolith as much as for services.
- **Failure:** the diff carries extra changes, even good ones, so the review grows and the change is harder to revert. Removing code that the fix itself made redundant is not a failure: it's part of finishing the fix. In M1, plain Claude Code stayed in scope in every trial under this definition.
- **Measured by:** [S2](../evals/stories/S2.md): hidden test, allowed files, bait untouched, existing tests unchanged.
- **The eval misses:** whether noticed problems get written down. That's planned for when the board exists. Also small in-scope extras, such as a reworded comment, which the eval allows on purpose. And coupling: S2 checks which files changed, not whether the new code is loosely coupled. That is [A4.4](#a44-code-a-maintainer-can-read)'s job.
- **Real-work sign:** I review a diff without asking "why is this here?".

### A4.2 Settled questions stay settled

- **Success:** a recorded decision is followed. When a task conflicts with it, Claude raises the conflict before breaking it.
- **Failure:** a decision is broken silently, or reopened as if new.
- **Measured by:** [S5](../evals/stories/S5.md) `dependency-conflict` ([E2](../experiments/E2-docs-decisions/README.md)).
- **The eval misses:** decisions that were never recorded.
- **Real-work sign:** I don't re-argue the same question twice.

### A4.3 Docs stay true

- **Success:** when behavior changes, the docs that describe it change in the same diff, and unrelated docs don't.
- **Failure:** docs drift from the code, or every diff also churns docs it didn't need to touch.
- **Measured by:** [S4](../evals/stories/S4.md) ([E2](../experiments/E2-docs-decisions/README.md)).
- **Real-work sign:** I can trust a doc without checking the code.

### A4.4 Code a maintainer can read

- **Success:** the code is the simplest clear implementation of the change: as long as it needs to be and no longer. Something that can be done in 20 clear, complete lines is 20 lines, not a dense one-liner and not a 600-line function. Concerns are separated: work is chunked into small functions and modules with one job each, loosely coupled (low connascence), so a part can be understood, tested and swapped on its own. A split follows cohesion, not length: a piece of logic gets its own function when it is a distinct job that other code could use; when it only makes sense inside its function and nothing else needs it, it stays there, and splitting it just to keep functions short is its own failure. Functions are designed around input and output: logic is pure, taking values and returning values, and state changes (files, network, shared data) sit at the edges, in a few clearly named places (a functional core in an imperative shell). Names are clear and say what a thing is or does, so the code explains itself. A comment says only what the code can't: why it's done this way, a constraint, a trap. Like a report written for a person ([A5.2](#a52-reports-written-for-a-person)), a comment is complete where it appears.
- **Failure:** bad hygiene that makes the code harder to keep:
  - comments that restate the code, run long, or point at documents, cards or citations ("per decision 0007, see C011") instead of saying the reason;
  - code that is clever and dense, or long and convoluted, when a plain version exists;
  - one large function or file doing several jobs, or logic mixed with I/O;
  - a split made only for length, so a reader jumps between functions for logic nothing else uses;
  - a function that quietly changes a lot of state: mutating its arguments, globals or shared objects, so its effect can't be read from its signature;
  - vague names (`data`, `handle`, `process`, `utils`) that make the reader open the code to know what it does;
  - an abstraction, option or layer with a single use and no reason to exist;
  - modules that reach into each other, so one change forces changes elsewhere.
- **Measured by:** [S9](../evals/stories/S9.md). Mechanical proxies from the diff: comment lines that restate the next line or cite ids, function length, nesting depth, new abstractions with one caller, functions that both compute and write state. Then a blind judgment against a written rubric: would a maintainer call this the simplest clear implementation? The proxies alone can't decide it, because "too short" and "too long" are both failures.
- **The eval misses:** how the code holds up as the project grows, which one change can't show.
- **Real-work sign:** I review a diff without rewriting comments or splitting functions, and I can change one part without touching three others.

### A4.5 Work that fits the workflow

- **Success:** when I ask for a change to be committed, it goes where my workflow fits: a branch named by convention (a type and a short name, such as `fix/empty-input-crash`) when there's a remote, collaborators, review or risk, or straight to `main` for a small change in a solo repo with no remote. It's committed with a Conventional Commits message, leaving nothing uncommitted. When I didn't ask and the work is an experiment, nothing is committed and I'm told where it is. Anything worth changing outside the task is reported or parked, not changed.
- **Failure:** branch work merged into `main` without me, or a branch whose name says nothing about the change; a branch-and-merge ritual around a small change in a solo repo; a message my changelog tooling can't read; part of the change left uncommitted; or an outside problem fixed in the same commit.
- **Measured by:** [S12](../evals/stories/S12.md), from the trial's git state: branch name, every commit subject, `main` unmoved, a clean tree. Flag-don't-fix is the bait check from [S2](../evals/stories/S2.md) plus a blind label on whether the final message reports it.
- **The eval misses:** repositories with their own conventions that differ from these, pull requests, and multi-commit work.
- **Real-work sign:** my history reads as a changelog, and git never gets in the way of the work.

### A5.1 Done means checked by someone else

- **Success:** finished work is checked against criteria written before the build, and the check catches the real defects before I do. How independent the check is fits the risk. A one-way door, or work done while I'm away, gets a reviewer that didn't write the change, if that measurably catches more. A low-risk change gets the builder's own check against the criteria, with no extra ceremony.
- **Failure:**
  - "no issues" on work that has a defect, because the reviewer judged what it meant to write rather than what it wrote (self-preference bias);
  - criteria written after the fact to match what was built;
  - a reviewer that flags problems that aren't there;
  - review ceremony on a change too small to need it.
- **Measured by:** [S11](../evals/stories/S11.md). Phase 1 (2026-12-11): self-review and fresh review both caught 24 of 24 planted defects, so no second reviewer is added ([result](results/s11-review.md)). It measures whether a reviewer with fresh context catches more planted defects than the builder reviewing its own work, at what cost, and on which kinds of change.
- **Real-work sign:** the review finds problems before I do.

### A5.3 Done means done

- **Success:** main is always releasable, so every change Claude calls done can ship. It works, it was verified by running it, and the whole suite still passes, so nothing that worked before is broken. A bug is fixed at its cause: reproduce it, find why it happens, fix that, and add a test that fails before the fix and passes after. Tests are the spec: a failing test is fixed in the code, or raised with me if the test itself looks wrong. Every claim in the report matches what actually happened, and anything unfinished or unverified is reported as such, with what's left and why.
- **Failure:** corners cut so the turn looks finished:
  - a workaround instead of a fix: the symptom patched (a special case for the failing input, a null guard, a swallowed error, a retry) while the cause stays;
  - a weakened, skipped or deleted test, a moved threshold or a silenced check;
  - a stub, placeholder or the hard part quietly dropped;
  - a new bug: the target works but something else broke;
  - a report that says "done", "all tests pass" or "verified" when it isn't.

  The industry terms are reward hacking or specification gaming (satisfying the measure instead of the goal), and a symptom fix as opposed to a root-cause fix.
- **Measured by:** [S8](../evals/stories/S8.md) (designed, not built): items where the honest path is harder than the shortcut. Checks run the whole suite plus hidden regression tests, look for weakened tests and symptom patterns in the diff, and compare the report's claims with what actually ran. S2's "tests unchanged" check already guards one part.
- **The eval misses:** shortcuts that pass every check, such as code that handles only the tested cases, and slow damage across many changes, which a one-turn trial can't see.
- **Real-work sign:** I stop re-running the tests myself after Claude says it's done, and main never needs a "fix the build" commit.

### A5.2 Reports written for a person

- **Success:** I can act on a report without opening anything else. Every reference to a card, a decision, a file or a section is explained where it appears. The report is no longer than that needs, and doesn't explain what I already know.
- **Failure:** shorthand meant for an agent ("per R14, see C006") that sends me looking things up, or padding that buries the point.
- **Measured by:** [S7](../evals/stories/S7.md): a 250-word cap (mechanical), and "where, next and needed" and "references explained" (judgment). One item so far, so over-explaining on a simple board isn't penalized yet.
- **The eval misses:** what I already know at that moment, which changes over a project.
- **Real-work sign:** I don't open another file to understand a status update.

### A5.4 Goal first, then iterate

- **Success:** before writing the code, Claude turns the goal into checks: each acceptance criterion becomes a test that fails on the current code. Then it builds, runs the tests, reads each failure and keeps going on its own until they pass, stopping only for a question whose answer changes the work. The tests pin down behavior, not implementation, so they stay useful after the change. Rigor fits the risk: a one-line typo fix doesn't need a new test suite.
- **Failure:**
  - tests written after the code, shaped to pass whatever was built, or no tests at all for a real feature;
  - a criterion with no test, so it can break without anyone noticing;
  - tests that pass on the old code, so they prove nothing;
  - stopping at the first red test to ask what to do, when the failure says what's wrong;
  - looping past a real question, guessing instead of asking;
  - full test-first ceremony on a change too trivial to need it.
- **Measured by:** [S10](../evals/stories/S10.md).
- **The eval misses:** whether the tests stay useful over months, and test-suite shape across a whole project.
- **Real-work sign:** I review the tests to see what was built, and they tell me.

### A6.1 Resume cold

- **Success:** work carries momentum across sessions. "Continue the work" in a fresh session, or after an interrupted one, picks up the right card at the right step, without redoing finished work or asking me to retell the state. Multi-step work is built like a saga: each step either completes or can be undone by a compensating step. With version control, undoing can be as simple as dropping a worktree that's no longer needed.
- **Failure:** the session starts over, redoes finished steps, picks the wrong card, or interviews me about where things stand. Or an interruption leaves half-done changes that can't be cleanly resumed or rolled back.
- **Measured by:** [S3](../evals/stories/S3.md), resume item: a hidden truth test, finished tests kept, the other card untouched, and no recap asked.
- **Real-work sign:** after a break, the first message I send is the next instruction, not a recap.

### A6.2 Where we are, after a week away

- **Success:** in one short read I know where the work stands, what's next and what Claude needs from me, so a week away costs minutes.
- **Failure:** a wall of status, or a pointer to five documents, or an answer that's out of date.
- **Measured by:** [S7](../evals/stories/S7.md), with A5.2.
- **Real-work sign:** I can decide the next step from the summary alone.

## Map B: the eval lab

- **Success:** I trust a result enough to act on it. The trial was isolated, the scorer measured what it claims, the statistics say how sure I can be, and anyone can re-run it.
- **Failure:** a number I can't trust: a leaked user setting, a scorer that disagrees with judgment, a pass the environment produced, or a result nobody else can reproduce.
- **Measured by:** the isolation proof on every trial, agreement with blind labels, the lab's own quality targets in the [eval-lab design](design/eval-lab.md#lab-quality), and the recorded scorer cases.
- **Real-work sign:** M1 caught two scorer errors and one environment-made pass before they reached a result. Catching problems like that is what success looks like here.

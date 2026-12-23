# 0004. Trial privately first, but keep the history public-safe from the first commit

Status: accepted
Date: 2026-12-08 · Revisit when: M1 closes · Confidence: high
Door: two-way

## Decision

I build this repo locally with no remote through M0 and the M1 calibration, written exactly as if it were public. At the M1 close I decide whether to publish. If I do, the same history is pushed unchanged. A scan runs before every commit and push, so nothing private enters that history. The cost is a scan to maintain and a habit of writing for strangers from day one.

## The problem

I want the build to be readable in public as a record of how it was made. But I don't yet know whether the method works. Publishing too early commits me in public to a method that might fail in M1. Building privately and cleaning up later risks leaving private details buried in old commits, and a leaked line can't be taken back once it is pushed.

## What mattered

1. Nothing private ever reaches a public history.
2. Freedom to stop or pivot after M1 without a public trail.
3. If published, the history shows the real order of work, not a tidied rewrite.

## Options I considered

- **Do nothing:** keep working in the existing private V2 repo. Rejected: its history is full of private paths and context, and it carries V2's design.
- **Public from the first commit.** Pro: the strongest proof of method. Con: it commits me in public before M1 shows whether the method works.
- **Private now, rewrite the history before publishing.** Pro: no up-front discipline. Con: a rewritten history no longer proves the order of work, and a missed detail leaks.
- **Local trial, public-safe from commit one.** Chosen. It meets all three criteria.

## Consequences

- Good: publishing is a push, not a cleanup project.
- Good: the scan protects against mistakes, not only against my memory.
- Bad: the scan needs a list of personal terms. The list lives outside the repo, so it can't leak itself, but it is one more file to keep current.
- Bad: a scan can only catch what it knows. A new kind of private detail needs a new pattern.
- Exit cost: low. If I never publish, nothing is lost.

## How I check it

- The [public-safety scan](../../scripts/scan-public.ts) runs as a pre-commit, commit-message and pre-push hook, and as the first CI job.
- Its tests plant each kind of private detail and prove the hook refuses the commit.
- Before any push, `npm run scan` checks every tracked file and every commit message in the history.

## Advice received

None yet.

## Prediction and result

- Prediction: at the M1 close, a scan of the whole history finds nothing.
- Result, 2026-12-22: not tested as written. I recorded no whole-history scan at the M1 close, and the publication plan changed (below).
- Change, 2026-12-22: published on GitHub. The board, the parking lot, the RAID log and raw run records stay private as working notes.
- Change, 2026-12-09: if I publish, the public repo starts from one `chore: initialize the project` commit instead of this history. The full history stays in the local repo. The scan still guards every file, because squashing removes old commits, not what the files contain.

## Links

[Writing rules](../writing.md), parking lot (publishing).

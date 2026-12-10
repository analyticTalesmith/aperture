# Case study: building Aperture evidence first

## Bottom line

Yes, for one of the two. On ambiguous requests, plain Claude Code asked before acting in only 3 of 15 trials. Usually it picked a reading, did the work, and explained its reading afterwards, which leaves room for help to show a gain. On staying in scope it mostly did well already. Getting there took two scorer fixes that reading the transcripts exposed, which is the method working ([M1 results](../results/m1.md)).

## The situation

I build large projects with Claude Code, alone. Across many sessions, work gets lost: a fresh session doesn't know where things stand, settled questions reopen, and diffs grow past what I can review. My second attempt at a toolkit for this grew to two thousand tests and never proved it helped ([chapter 1](01-v2-postmortem.md)).

## The approach

Measure first. Each need becomes a user story with checks a script can run. Each story is scored on plain Claude Code before anything is built for it, and a story gets heavier help only when the lighter level measurably fails ([decision 0001](../decisions/0001-user-stories-and-the-intervention-ladder.md)).

## Chapters

| # | Chapter | State |
|---|---|---|
| 1 | [Why I started over: the V2 postmortem](01-v2-postmortem.md) | Written |
| 2 | Building the eval lab (M0): what the method looks like before any product | At the M0 close |
| 3 | Calibration (M1): what plain Claude Code does on the first two stories | At the M1 close |

## What this case study will not claim

It shows results for one developer, on one machine, with small samples. Where a result is inconclusive, it says so.

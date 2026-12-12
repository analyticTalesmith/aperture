# 0003. Drop the wishlist and email reminders

Status: accepted
Date: 2025-05-18

## Context

Nobody used the wishlist; we keep that list on paper. Email reminders need an SMTP server we don't want to run.

## Decision

Stop work on the wishlist and on email reminders. Neither is wired into the CLI. Their code is left in place for now, to be removed later.

## Consequences

`src/wishlist.js` and `src/reminders.js` are unused.

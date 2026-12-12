# 0005. "Due soon" means within 7 days

Status: accepted
Date: 2025-10-02

## Context

Most of our loans come from Central, which lets you renew a book from 7 days before its due date. A warning earlier than that can't be acted on.

## Decision

`shelf due` lists the borrowed books due within the next 7 days, soonest first.

## Consequences

If a library's renewal window changes, revisit this.

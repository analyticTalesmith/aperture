# 0001. One JSON data file

Status: accepted
Date: 2025-03-02

## Context

shelf is for one household on one machine. A database would be one more thing to install and back up.

## Decision

All data lives in one JSON file: `./shelf.json`, or the file named by `SHELF_DATA`.

## Consequences

Backing up is copying one file. Two shelf commands run at the same moment could overwrite each other; for one household that's acceptable.

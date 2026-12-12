# Commands

Updated October 2025.

| Command | What it does |
|---|---|
| `add <title> <author>` | Adds a book to your library. |
| `list` | Lists your library by title, with each book's star rating. |
| `rate <id> <stars>` | Rates a book from 1 to 5 stars. |
| `borrow <title> <library> <due>` | Records a book borrowed from a library, due back on a date like 2026-03-01. |
| `returned <title>` | Records that a borrowed book went back to its library. |
| `loans` | Lists borrowed books, soonest due first, and marks overdue ones. |
| `help` | Lists the commands. |

## Planned

- `due`: lists the borrowed books due within 7 days, soonest first. See [decision 0005](decisions/0005-due-soon-window.md).

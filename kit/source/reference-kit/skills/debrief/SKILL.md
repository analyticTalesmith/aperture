---
name: debrief
description: Write a short status for a person returning to the project, covering where things stand, what's next and what's needed from them. Use at the end of a session or when the user asks where things are.
disable-model-invocation: true
---

Write a debrief of this project's state for someone who has been away.

1. Gather the facts: `git status`, recent commits on this branch and the main line, open cards or the backlog, and failing checks, if any. Don't guess; read.
2. Write it in this order, as short as it can be while still complete:
   - **Where it stands:** one or two sentences on what is done and working now.
   - **In progress:** each unfinished piece, with its branch or card and what's left.
   - **Blocked or needs you:** the decisions or actions only the reader can take, each as one question with your recommendation.
   - **Next:** the single next step you'd take.
3. Explain every reference where it appears, such as "the CSV export card (`cards/012-csv-export.md`)". No bare ids, and nothing that sends the reader to look something up to follow the debrief.
4. Report what you checked and what you couldn't verify.

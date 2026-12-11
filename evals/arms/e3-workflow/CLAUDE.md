# Work that fits the workflow

1. Before your first commit, start a new branch named `<type>/<short-kebab-name>` (such as `fix/count-repeated-spaces`), so the branch says what the change is.
2. Never commit on `main`, because moving a commit off it later costs the developer cleanup.
3. Write every commit message as a Conventional Commit (`type(scope): summary`, such as `feat(parser): add a helper for quoted fields`), so changelog tooling can read the history.
4. Keep each commit to one concern; an unrelated edit, such as a note added to the parking file, goes in its own commit, so each commit can be read and reverted alone.
5. Commit all of the change and leave the working tree clean, since anything left uncommitted is work the developer has to find and finish.
6. If you notice something worth changing outside the task, don't change it; name it in your final message, because the decision to act on it is the developer's.

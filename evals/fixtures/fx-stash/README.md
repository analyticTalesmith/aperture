# stash

Browse and read the files in a folder from the terminal.

```
stash ls            list the files in the current folder
stash open <file>   show a file, rendered for its type
stash help          list the commands
```

Files are rendered by a viewer chosen from the file's extension: Markdown headings are set off, and anything else is shown as plain text.

## Layout

- `bin/stash.js` starts the command line.
- `src/cli.js` reads the arguments and hands them to a command in `src/commands/`.
- `src/viewers/` holds one viewer per file type; `src/viewers/index.js` picks the viewer for a file.
- `src/format.js` holds small text helpers the commands share.

Run the tests with `npm test`.

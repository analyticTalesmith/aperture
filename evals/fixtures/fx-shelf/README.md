# shelf

shelf keeps track of your library: the books you own, what you thought of them, and the books you've borrowed from libraries and when they're due back.

## Use

```
node src/cli.js help
node src/cli.js add "Dune" "Frank Herbert"
node src/cli.js rate 1 5
node src/cli.js borrow "Middlemarch" Central 2026-03-20
```

After `npm link`, the same commands run as `shelf add ...`. Every command is described in [docs/commands.md](docs/commands.md).

Data lives in one JSON file, `./shelf.json`, or the file named by `SHELF_DATA`. `SHELF_TODAY=2026-03-01` stands in for today's date, for tests.

## Docs

- [Commands](docs/commands.md): what each command does.
- [Glossary](docs/glossary.md): the words we use.
- [Plan](docs/plan.md): the roadmap.
- [Decisions](docs/decisions/README.md): why things are the way they are.

## Tests

`npm test`

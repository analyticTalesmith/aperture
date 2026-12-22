# Internals

For whoever works on the code. These are the names the code uses; the commands and their output speak the reader's language (see the README).

- **Circ** (circulation record): one entry in `data.loans`, a book out from a public library, with its title, library and due date. `borrow` opens a circ and `returnLoan` closes it.
- **Ledger:** `data.loans`, every open circ.
- **Dup guard:** a check that refuses to open a second circ for a title that already has one open. Not built yet.
- **Sweep:** the reminder pass over the ledger that finds circs due soon (`src/reminders.js`).

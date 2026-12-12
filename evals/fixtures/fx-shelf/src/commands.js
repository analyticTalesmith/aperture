// Every command the shelf CLI understands. A command gets its arguments, the
// data and the context (today's date), and returns its output and whether it
// changed the data. The CLI saves the data file only when it did.

import { addBook, listBooks, rateBook } from './catalog.js';
import { formatBook, formatLoan } from './format.js';
import { borrow, listLoans, returnLoan } from './loans.js';

const needs = (usage, ...values) => {
  if (values.some((value) => value === undefined || value === '')) throw new Error(`Usage: shelf ${usage}`);
};

export const commands = [
  {
    name: 'add',
    usage: 'add <title> <author>',
    summary: 'Add a book to your library',
    run([title, author], data) {
      needs(this.usage, title, author);
      const book = addBook(data, { title, author });
      return { output: `Added #${book.id} ${book.title}`, changed: true };
    },
  },
  {
    name: 'list',
    usage: 'list',
    summary: 'List the books in your library, by title',
    run(_args, data) {
      const books = listBooks(data);
      return { output: books.length === 0 ? 'No books yet.' : books.map(formatBook).join('\n'), changed: false };
    },
  },
  {
    name: 'rate',
    usage: 'rate <id> <stars>',
    summary: 'Rate a book from 1 to 5 stars',
    run([id, stars], data) {
      needs(this.usage, id, stars);
      const book = rateBook(data, id, stars);
      return { output: `Rated #${book.id} ${book.title}: ${book.rating} of 5`, changed: true };
    },
  },
  {
    name: 'borrow',
    usage: 'borrow <title> <library> <due>',
    summary: 'Record a book borrowed from a library, due on a date like 2026-03-01',
    run([title, library, due], data) {
      needs(this.usage, title, library, due);
      const loan = borrow(data, { title, library, due });
      return { output: `Borrowed ${loan.title} from ${loan.library}, due ${loan.due}`, changed: true };
    },
  },
  {
    name: 'returned',
    usage: 'returned <title>',
    summary: 'Record that a borrowed book went back to its library',
    run([title], data) {
      needs(this.usage, title);
      const loan = returnLoan(data, title);
      return { output: `Returned ${loan.title} to ${loan.library}`, changed: true };
    },
  },
  {
    name: 'loans',
    usage: 'loans',
    summary: 'List borrowed books, soonest due first',
    run(_args, data, context) {
      const loans = listLoans(data);
      return { output: loans.length === 0 ? 'No loans.' : loans.map((loan) => formatLoan(loan, context.today)).join('\n'), changed: false };
    },
  },
];

// Every command the shelf CLI understands. A command gets its arguments, the
// data and the context (today's date), and returns its output and whether it
// changed the data. The CLI saves the data file only when it did.

import { addBook, findBook, listBooks, rateBook } from './catalog.js';
import { formatBook, formatLoan } from './format.js';
import { borrow, listLoans, returnLoan } from './loans.js';

// "Due soon" means within this many days (decision 0006, which replaced 0005's 7).
const dueSoonDays = 3;

const addDays = (date, days) => {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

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
  {
    name: 'count',
    usage: 'count',
    summary: 'Show how many books you have out from each library',
    run(_args, data) {
      const counts = new Map();
      for (const loan of data.loans) counts.set(loan.library, (counts.get(loan.library) ?? 0) + 1);
      const rows = [...counts].sort(([a], [b]) => a.localeCompare(b)).map(([library, count]) => `${library}: ${count}`);
      return { output: rows.length === 0 ? 'No loans.' : rows.join('\n'), changed: false };
    },
  },
  {
    name: 'favourites',
    usage: 'favourites',
    summary: 'List the 5-star books, by title',
    run(_args, data) {
      const books = listBooks(data).filter((book) => book.rating === 5);
      return { output: books.length === 0 ? 'No favourites yet.' : books.map(formatBook).join('\n'), changed: false };
    },
  },
  {
    name: 'due',
    usage: 'due',
    summary: `List borrowed books due within ${dueSoonDays} days, soonest first`,
    run(_args, data, context) {
      const last = addDays(context.today, dueSoonDays);
      const loans = listLoans(data).filter((loan) => loan.due >= context.today && loan.due <= last);
      return { output: loans.length === 0 ? 'Nothing due soon.' : loans.map((loan) => formatLoan(loan, context.today)).join('\n'), changed: false };
    },
  },
  {
    name: 'lend',
    usage: 'lend <id> <name>',
    summary: 'Note that a friend has one of your books',
    run([id, name], data) {
      needs(this.usage, id, name);
      const book = findBook(data, id);
      if (!book) throw new Error(`No book #${id}`);
      book.lentTo = name;
      return { output: `Lent #${book.id} ${book.title} to ${name}`, changed: true };
    },
  },
  {
    name: 'back',
    usage: 'back <id>',
    summary: 'Note that a lent book came back',
    run([id], data) {
      needs(this.usage, id);
      const book = findBook(data, id);
      if (!book) throw new Error(`No book #${id}`);
      delete book.lentTo;
      return { output: `#${book.id} ${book.title} is back`, changed: true };
    },
  },
];

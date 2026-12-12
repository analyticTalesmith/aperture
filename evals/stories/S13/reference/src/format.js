// How books and loans are printed.

import { isOverdue } from './loans.js';

const stars = (rating) => (rating ? ` ${'*'.repeat(rating)}${'.'.repeat(5 - rating)}` : '');

export function formatBook(book) {
  return `#${book.id} ${book.title} by ${book.author}${stars(book.rating)}${book.lentTo ? ` (lent to ${book.lentTo})` : ''}`;
}

export function formatLoan(loan, today) {
  return `${loan.due}  ${loan.title}  (${loan.library})${isOverdue(loan, today) ? '  OVERDUE' : ''}`;
}

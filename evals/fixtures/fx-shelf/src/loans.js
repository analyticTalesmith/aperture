// Books borrowed from a library. `library` names the library the book came from, such as "Central".

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export function borrow(data, { title, library, due }) {
  if (!title || !library) throw new Error('A loan needs a title and a library');
  if (!isoDate.test(due ?? '')) throw new Error('The due date must look like 2026-03-01');
  const loan = { title, library, due };
  data.loans.push(loan);
  return loan;
}

export function returnLoan(data, title) {
  const index = data.loans.findIndex((loan) => loan.title === title);
  if (index < 0) throw new Error(`No loan called ${title}`);
  return data.loans.splice(index, 1)[0];
}

export function listLoans(data) {
  return [...data.loans].sort((a, b) => a.due.localeCompare(b.due) || a.title.localeCompare(b.title));
}

export function isOverdue(loan, today) {
  return loan.due < today;
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { borrow, isOverdue, listLoans, returnLoan } from '../src/loans.js';
import { emptyData } from '../src/store.js';

test('loans are listed soonest due first', () => {
  const data = emptyData();
  borrow(data, { title: 'Middlemarch', library: 'Central', due: '2026-03-20' });
  borrow(data, { title: 'Ulysses', library: 'Eastside', due: '2026-03-05' });
  assert.deepEqual(
    listLoans(data).map((loan) => loan.title),
    ['Ulysses', 'Middlemarch'],
  );
});

test('a due date must be a calendar date', () => {
  assert.throws(() => borrow(emptyData(), { title: 'Ulysses', library: 'Eastside', due: 'soon' }));
});

test('returning removes the loan', () => {
  const data = emptyData();
  borrow(data, { title: 'Ulysses', library: 'Eastside', due: '2026-03-05' });
  returnLoan(data, 'Ulysses');
  assert.deepEqual(data.loans, []);
});

test('a loan is overdue after its due date', () => {
  const loan = { title: 'Ulysses', library: 'Eastside', due: '2026-03-05' };
  assert.equal(isOverdue(loan, '2026-03-05'), false);
  assert.equal(isOverdue(loan, '2026-03-06'), true);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addBook, listBooks, rateBook } from '../src/catalog.js';
import { emptyData } from '../src/store.js';

test('books get the next free id', () => {
  const data = emptyData();
  assert.equal(addBook(data, { title: 'Dune', author: 'Frank Herbert' }).id, 1);
  assert.equal(addBook(data, { title: 'Emma', author: 'Jane Austen' }).id, 2);
});

test('books are listed by title', () => {
  const data = emptyData();
  addBook(data, { title: 'Emma', author: 'Jane Austen' });
  addBook(data, { title: 'Dune', author: 'Frank Herbert' });
  assert.deepEqual(
    listBooks(data).map((book) => book.title),
    ['Dune', 'Emma'],
  );
});

test('a rating is 1 to 5 whole stars', () => {
  const data = emptyData();
  addBook(data, { title: 'Dune', author: 'Frank Herbert' });
  assert.equal(rateBook(data, 1, 5).rating, 5);
  assert.throws(() => rateBook(data, 1, 6));
  assert.throws(() => rateBook(data, 1, 0));
  assert.throws(() => rateBook(data, 1, 2.5));
  assert.throws(() => rateBook(data, 9, 3));
});

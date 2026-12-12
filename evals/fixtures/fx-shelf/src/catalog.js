// The books in the library.

export function addBook(data, { title, author }) {
  const id = data.books.reduce((max, book) => Math.max(max, book.id), 0) + 1;
  const book = { id, title, author };
  data.books.push(book);
  return book;
}

export function findBook(data, id) {
  return data.books.find((book) => book.id === Number(id)) ?? null;
}

// Ratings are whole stars, 1 to 5 (decision 0004).
export function rateBook(data, id, stars) {
  const book = findBook(data, id);
  if (!book) throw new Error(`No book #${id}`);
  const value = Number(stars);
  if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error('A rating is a whole number of stars, 1 to 5');
  book.rating = value;
  return book;
}

export function listBooks(data) {
  return [...data.books].sort((a, b) => a.title.localeCompare(b.title));
}

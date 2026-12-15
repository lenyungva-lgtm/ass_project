const Book = require("../models/Book");
const { getPool, sql } = require("../config/db");

function createBookRepository(booksFile) {
  let books = [];
  let writeQueue = Promise.resolve();

  async function initialize() {
    const storedBooks = await readJsonFile(booksFile);
    if (!Array.isArray(storedBooks)) {
      throw new Error(`Book store must contain a JSON array: ${booksFile}`);
    }
    books = storedBooks;
  }

  function getAll() {
    return books;
  }

  function add(validatedBook) {
    const result = writeQueue.then(async () => {
      const book = Book.fromValidated(validatedBook, books.length);
      const nextBooks = [book, ...books];
      await writeJsonFile(booksFile, nextBooks);
      books = nextBooks;
      return book;
    });
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  function update(id, validatedBook) {
    const result = writeQueue.then(async () => {
      const index = books.findIndex((book) => book.id === id);
      if (index === -1) {
        return null;
      }

      const existing = books[index];
      const updated = {
        ...existing,
        ...validatedBook,
        status:
          validatedBook.copies === 0
            ? "On loan"
            : validatedBook.copies === 1
              ? "Low stock"
              : "Available",
        initials: validatedBook.title
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase(),
      };
      const nextBooks = books.map((book, bookIndex) =>
        bookIndex === index ? updated : book,
      );
      await writeJsonFile(booksFile, nextBooks);
      books = nextBooks;
      return updated;
    });
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  function remove(id) {
    const result = writeQueue.then(async () => {
      const index = books.findIndex((book) => book.id === id);
      if (index === -1) {
        return null;
      }

      const deleted = books[index];
      const nextBooks = books.filter((book) => book.id !== id);
      await writeJsonFile(booksFile, nextBooks);
      books = nextBooks;
      return deleted;
    });
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  return { initialize, getAll, add, update, remove, delete: remove };
}

module.exports = createBookRepository;

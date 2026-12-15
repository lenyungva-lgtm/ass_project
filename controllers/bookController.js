const Book = require("../models/Book");

function createBookController(bookRepository) {
  function getBooks(request, response) {
    const books = bookRepository.getAll();
    response.json({ books, stats: Book.getStats(books) });
  }

  async function createBook(request, response) {
    const validated = Book.validate(request.body);
    if (validated.error) {
      return response.status(400).json({ error: validated.error });
    }

    try {
      const book = await bookRepository.add(validated.value);
      return response.status(201).json({
        book,
        stats: Book.getStats(bookRepository.getAll()),
      });
    } catch (error) {
      console.error("Could not save book record:", error);
      return response
        .status(500)
        .json({ error: "The book record could not be saved." });
    }
  }

  async function updateBook(request, response) {
    const validated = Book.validate(request.body);
    if (validated.error) {
      return response.status(400).json({ error: validated.error });
    }

    try {
      const update = bookRepository.update;
      if (typeof update !== "function") {
        throw new Error("The book repository does not support updates.");
      }
      const book = await update(request.params.id, validated.value);
      if (!book) {
        return response.status(404).json({ error: "Book not found." });
      }
      return response.json({
        book,
        stats: Book.getStats(bookRepository.getAll()),
      });
    } catch (error) {
      console.error("Could not update book record:", error);
      return response
        .status(500)
        .json({ error: "The book record could not be updated." });
    }
  }

  async function deleteBook(request, response) {
    try {
      const remove =
        bookRepository.remove ||
        bookRepository.delete ||
        bookRepository.deleteBook;
      if (typeof remove !== "function") {
        throw new Error("The book repository does not support deletion.");
      }
      const deleted = await remove(request.params.id);
      if (!deleted) {
        return response.status(404).json({ error: "Book not found." });
      }
      return response.json({
        book: deleted,
        deleted,
        stats: Book.getStats(bookRepository.getAll()),
      });
    } catch (error) {
      console.error("Could not delete book record:", error);
      return response
        .status(500)
        .json({ error: "The book record could not be deleted." });
    }
  }

  return { getBooks, createBook, updateBook, deleteBook };
}

module.exports = createBookController;

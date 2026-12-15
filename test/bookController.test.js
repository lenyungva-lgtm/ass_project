const assert = require("node:assert/strict");
const { test } = require("node:test");
const Book = require("../models/Book");
const createBookController = require("../controllers/bookController");

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("book controller returns records and computed stats", () => {
  const books = [
    {
      id: "book-1",
      title: "Test Book",
      copies: 3,
      status: "Available",
    },
  ];
  const controller = createBookController({ getAll: () => books });
  const response = createResponse();

  controller.getBooks({}, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.books, books);
  assert.equal(response.body.stats.totalTitles, 1);
  assert.equal(response.body.stats.availableCopies, 3);
});

test("book controller rejects invalid records and creates valid records", async () => {
  const books = [];
  const repository = {
    getAll: () => books,
    async add(value) {
      const book = Book.fromValidated(value, books.length);
      books.unshift(book);
      return book;
    },
  };
  const controller = createBookController(repository);
  const invalidResponse = createResponse();

  await controller.createBook(
    { body: { title: "Incomplete" } },
    invalidResponse,
  );
  assert.equal(invalidResponse.statusCode, 400);
  assert.equal(books.length, 0);

  const createdResponse = createResponse();
  await controller.createBook(
    {
      body: {
        title: "Controller Test",
        author: "Test Author",
        callNumber: "QA1",
        format: "Paperback",
        department: "Literature",
        copies: 2,
      },
    },
    createdResponse,
  );
  assert.equal(createdResponse.statusCode, 201);
  assert.equal(createdResponse.body.book.title, "Controller Test");
  assert.equal(createdResponse.body.stats.totalTitles, 1);
});

test("book controller updates and deletes records", async () => {
  let books = [
    {
      id: "book-1",
      title: "Old Title",
      author: "Old Author",
      callNumber: "QA1",
      isbn: "",
      format: "Paperback",
      department: "Literature",
      copies: 1,
      status: "Low stock",
    },
  ];
  const repository = {
    getAll: () => books,
    async update(id, value) {
      const index = books.findIndex((book) => book.id === id);
      if (index === -1) return null;
      books[index] = {
        ...books[index],
        ...value,
        status: value.copies === 1 ? "Low stock" : "Available",
      };
      return books[index];
    },
    async remove(id) {
      const index = books.findIndex((book) => book.id === id);
      if (index === -1) return null;
      return books.splice(index, 1)[0];
    },
  };
  const controller = createBookController(repository);

  const updatedResponse = createResponse();
  await controller.updateBook(
    {
      params: { id: "book-1" },
      body: {
        title: "Updated Title",
        author: "Updated Author",
        callNumber: "QA2",
        format: "Hardcover",
        department: "Design",
        copies: 3,
      },
    },
    updatedResponse,
  );
  assert.equal(updatedResponse.statusCode, 200);
  assert.equal(updatedResponse.body.book.title, "Updated Title");
  assert.equal(updatedResponse.body.stats.totalTitles, 1);

  const deletedResponse = createResponse();
  await controller.deleteBook(
    {
      params: { id: "book-1" },
    },
    deletedResponse,
  );
  assert.equal(deletedResponse.statusCode, 200);
  assert.equal(deletedResponse.body.deleted.title, "Updated Title");
  assert.equal(deletedResponse.body.stats.totalTitles, 0);

  const missingResponse = createResponse();
  await controller.deleteBook(
    {
      params: { id: "missing" },
    },
    missingResponse,
  );
  assert.equal(missingResponse.statusCode, 404);
});

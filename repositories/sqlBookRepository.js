const { getPool, sql } = require("../config/db");
const Book = require("../models/Book");

function createSqlBookRepository() {
  let books = [];

  function mapBook(row) {
    return {
      id: row.Id,
      title: row.Title,
      author: row.Author,
      callNumber: row.CallNumber,
      format: row.Format,
      department: row.Department,
      status: row.Status,
      copies: row.Copies,
      isbn: row.Isbn,
      cover: row.Cover,
      initials: row.Initials,
    };
  }

  async function initialize() {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT Id, Title, Author, CallNumber, Format, Department, Status,
             Copies, Isbn, Cover, Initials
      FROM dbo.Books
      ORDER BY Title
    `);
    books = result.recordset.map(mapBook);
  }

  function getAll() {
    return books;
  }

  async function add(validatedBook) {
    const pool = await getPool();
    const book = Book.fromValidated(validatedBook, books.length);
    await pool
      .request()
      .input("Id", sql.NVarChar(36), book.id)
      .input("Title", sql.NVarChar(120), book.title)
      .input("Author", sql.NVarChar(100), book.author)
      .input("CallNumber", sql.NVarChar(30), book.callNumber)
      .input("Format", sql.NVarChar(20), book.format)
      .input("Department", sql.NVarChar(100), book.department)
      .input("Status", sql.NVarChar(20), book.status)
      .input("Copies", sql.Int, book.copies)
      .input("Isbn", sql.NVarChar(20), book.isbn)
      .input("Cover", sql.NVarChar(30), book.cover)
      .input("Initials", sql.NVarChar(10), book.initials).query(`
        INSERT INTO dbo.Books
          (Id, Title, Author, CallNumber, Format, Department, Status, Copies, Isbn, Cover, Initials)
        VALUES
          (@Id, @Title, @Author, @CallNumber, @Format, @Department, @Status, @Copies, @Isbn, @Cover, @Initials)
      `);
    books = [book, ...books];
    return book;
  }

  async function update(id, validatedBook) {
    const existing = books.find((book) => book.id === id);
    if (!existing) {
      return null;
    }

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
    const pool = await getPool();
    await pool
      .request()
      .input("Id", sql.NVarChar(36), id)
      .input("Title", sql.NVarChar(120), updated.title)
      .input("Author", sql.NVarChar(100), updated.author)
      .input("CallNumber", sql.NVarChar(30), updated.callNumber)
      .input("Format", sql.NVarChar(20), updated.format)
      .input("Department", sql.NVarChar(100), updated.department)
      .input("Status", sql.NVarChar(20), updated.status)
      .input("Copies", sql.Int, updated.copies)
      .input("Isbn", sql.NVarChar(20), updated.isbn)
      .input("Initials", sql.NVarChar(10), updated.initials).query(`
        UPDATE dbo.Books
        SET Title=@Title, Author=@Author, CallNumber=@CallNumber, Format=@Format,
            Department=@Department, Status=@Status, Copies=@Copies, Isbn=@Isbn, Initials=@Initials
        WHERE Id=@Id
      `);
    books = books.map((book) => (book.id === id ? updated : book));
    return updated;
  }

  async function remove(id) {
    const deleted = books.find((book) => book.id === id);
    if (!deleted) {
      return null;
    }
    const pool = await getPool();
    await pool
      .request()
      .input("Id", sql.NVarChar(36), id)
      .query("DELETE FROM dbo.Books WHERE Id=@Id");
    books = books.filter((book) => book.id !== id);
    return deleted;
  }

  return { initialize, getAll, add, update, remove, delete: remove };
}

module.exports = createSqlBookRepository;

const assert = require("node:assert/strict");
const { test } = require("node:test");
const Book = require("../models/Book");

test("validates and normalizes required catalog fields", () => {
  const result = Book.validate({
    title: "  Practical TypeScript  ",
    author: "  Alex Writer ",
    callNumber: " QA76 .P1 ",
    format: "Paperback",
    department: "Computer Science",
    copies: 4,
  });

  assert.deepEqual(result.value, {
    title: "Practical TypeScript",
    author: "Alex Writer",
    callNumber: "QA76 .P1",
    isbn: "",
    format: "Paperback",
    department: "Computer Science",
    copies: 4,
  });
});

test("accepts every supported department", () => {
  const departments = [
    "Computer Science",
    "Literature",
    "History",
    "Design",
    "អក្សរសាស្ត្រខ្មែរ",
    "កំណាព្យខ្មែរ",
    "រឿងព្រេងខ្មែរ",
    "ប្រវត្តិសាស្ត្រ",
  ];

  for (const department of departments) {
    assert.equal(
      Book.validate({
        title: "Book",
        author: "Author",
        callNumber: "QA1",
        format: "Paperback",
        department,
        copies: 1,
      }).error,
      undefined,
      `Department should be supported: ${department}`,
    );
  }
});

test("rejects unsupported formats and invalid copy counts", () => {
  const base = {
    title: "Book",
    author: "Author",
    callNumber: "QA1",
    format: "Paperback",
    department: "Literature",
    copies: 1,
  };

  assert.match(Book.validate({ ...base, format: "Audio" }).error, /Format/);
  assert.match(Book.validate({ ...base, copies: -1 }).error, /Copies/);
});

test("builds inventory statuses and summary stats from records", () => {
  const validated = Book.validate({
    title: "Single Copy",
    author: "Author",
    callNumber: "QA1",
    format: "Hardcover",
    department: "Design",
    copies: 1,
  });
  const lowStockBook = Book.fromValidated(validated.value, 0);
  const onLoanBook = Book.fromValidated({ ...validated.value, copies: 0 }, 1);
  const stats = Book.getStats([lowStockBook, onLoanBook]);

  assert.equal(lowStockBook.status, "Low stock");
  assert.equal(onLoanBook.status, "On loan");
  assert.equal(stats.totalTitles, 2);
  assert.equal(stats.availableCopies, 1);
  assert.equal(stats.onLoan, 1);
  assert.equal(stats.needsAttention, 1);
});

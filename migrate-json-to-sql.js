const fs = require("node:fs/promises");
const path = require("node:path");
const { getPool, sql, closePool, database, server } = require("./config/db");

async function migrate() {
  const pool = await getPool();

  await pool.request().batch(`
    IF OBJECT_ID(N'dbo.Books', N'U') IS NULL
    CREATE TABLE dbo.Books (
      Id nvarchar(36) NOT NULL PRIMARY KEY,
      Title nvarchar(120) NOT NULL,
      Author nvarchar(100) NOT NULL,
      CallNumber nvarchar(30) NOT NULL,
      Format nvarchar(20) NOT NULL,
      Department nvarchar(100) NOT NULL,
      Status nvarchar(20) NOT NULL,
      Copies int NOT NULL,
      Isbn nvarchar(20) NOT NULL,
      Cover nvarchar(30) NOT NULL,
      Initials nvarchar(10) NOT NULL
    );

    IF OBJECT_ID(N'dbo.Categories', N'U') IS NULL
    CREATE TABLE dbo.Categories (
      Id nvarchar(36) NOT NULL PRIMARY KEY,
      [Type] nvarchar(10) NOT NULL,
      Name nvarchar(80) NOT NULL
    );
  `);

  const booksResult = await pool
    .request()
    .query("SELECT COUNT(*) AS Count FROM dbo.Books");
  if (booksResult.recordset[0].Count === 0) {
    const books = JSON.parse(
      await fs.readFile(path.join(__dirname, "data", "books.json"), "utf8"),
    );
    for (const book of books) {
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
    }
  }

  const categoriesResult = await pool
    .request()
    .query("SELECT COUNT(*) AS Count FROM dbo.Categories");
  if (categoriesResult.recordset[0].Count === 0) {
    const categories = JSON.parse(
      await fs.readFile(
        path.join(__dirname, "data", "categories.json"),
        "utf8",
      ),
    );
    for (const category of categories) {
      await pool
        .request()
        .input("Id", sql.NVarChar(36), category.id)
        .input("Type", sql.NVarChar(10), category.type)
        .input("Name", sql.NVarChar(80), category.name)
        .query(
          "INSERT INTO dbo.Categories (Id, [Type], Name) VALUES (@Id, @Type, @Name)",
        );
    }
  }

  const totals = await pool.request().query(`
    SELECT
      (SELECT COUNT(*) FROM dbo.Books) AS Books,
      (SELECT COUNT(*) FROM dbo.Categories) AS Categories
  `);
  console.log(`Migrated data to ${server}/${database}:`, totals.recordset[0]);
}

migrate()
  .catch((error) => {
    console.error("SQL migration failed:", error);
    process.exitCode = 1;
  })
  .finally(closePool);

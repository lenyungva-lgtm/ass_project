const { getPool, sql } = require("../config/db");
const Category = require("../models/Category");

function createCategoryRepository() {
  let categories = [];

  async function initialize() {
    const pool = await getPool();
    const result = await pool
      .request()
      .query("SELECT Id, [Type], Name FROM dbo.Categories");
    categories = result.recordset.map((row) => ({
      id: row.Id,
      type: row.Type,
      name: row.Name,
    }));
  }

  function getAll(type) {
    return type
      ? categories.filter((category) => category.type === type)
      : categories;
  }

  async function add(validatedCategory) {
    const pool = await getPool();
    const category = Category.fromValidated(validatedCategory);
    await pool
      .request()
      .input("Id", sql.NVarChar(36), category.id)
      .input("Type", sql.NVarChar(10), category.type)
      .input("Name", sql.NVarChar(80), category.name)
      .query(
        "INSERT INTO dbo.Categories (Id, [Type], Name) VALUES (@Id, @Type, @Name)",
      );
    categories = [...categories, category];
    return category;
  }

  async function update(id, validatedCategory) {
    const existing = categories.find((category) => category.id === id);
    if (!existing) {
      return null;
    }

    const updated = { ...existing, ...validatedCategory };
    const pool = await getPool();
    await pool
      .request()
      .input("Id", sql.NVarChar(36), id)
      .input("Type", sql.NVarChar(10), updated.type)
      .input("Name", sql.NVarChar(80), updated.name)
      .query("UPDATE dbo.Categories SET [Type]=@Type, Name=@Name WHERE Id=@Id");
    categories = categories.map((category) =>
      category.id === id ? updated : category,
    );
    return updated;
  }

  async function remove(id) {
    const deleted = categories.find((category) => category.id === id);
    if (!deleted) {
      return null;
    }

    const pool = await getPool();
    await pool
      .request()
      .input("Id", sql.NVarChar(36), id)
      .query("DELETE FROM dbo.Categories WHERE Id=@Id");
    categories = categories.filter((category) => category.id !== id);
    return deleted;
  }

  return { initialize, getAll, add, update, remove };
}

module.exports = createCategoryRepository;

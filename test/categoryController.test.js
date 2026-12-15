const assert = require("node:assert/strict");
const { test } = require("node:test");
const createCategoryController = require("../controllers/categoryController");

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

test("category controller filters and validates category requests", async () => {
  const categories = [{ id: "folder-1", type: "folder", name: "Research" }];
  const controller = createCategoryController({
    getAll: (type) =>
      type
        ? categories.filter((category) => category.type === type)
        : categories,
  });
  const response = createResponse();

  controller.getCategories({ query: { type: "folder" } }, response);
  assert.deepEqual(response.body.categories, categories);

  const invalidResponse = createResponse();
  controller.getCategories({ query: { type: "other" } }, invalidResponse);
  assert.equal(invalidResponse.statusCode, 400);
});

test("category controller creates, updates, and deletes categories", async () => {
  let category = null;
  const controller = createCategoryController({
    getAll: () => (category ? [category] : []),
    async add(value) {
      category = { id: "category-1", ...value };
      return category;
    },
    async update(id, value) {
      if (!category || id !== category.id) return null;
      category = { ...category, ...value };
      return category;
    },
    async remove(id) {
      if (!category || id !== category.id) return null;
      const deleted = category;
      category = null;
      return deleted;
    },
  });
  const body = { type: "file", name: "Reports" };

  const createdResponse = createResponse();
  await controller.createCategory({ body }, createdResponse);
  assert.equal(createdResponse.statusCode, 201);

  const updatedResponse = createResponse();
  await controller.updateCategory(
    { params: { id: "category-1" }, body: { ...body, name: "Archive" } },
    updatedResponse,
  );
  assert.equal(updatedResponse.body.category.name, "Archive");

  const deletedResponse = createResponse();
  await controller.deleteCategory(
    { params: { id: "category-1" } },
    deletedResponse,
  );
  assert.equal(deletedResponse.body.deleted.name, "Archive");

  const missingResponse = createResponse();
  await controller.deleteCategory(
    { params: { id: "missing" } },
    missingResponse,
  );
  assert.equal(missingResponse.statusCode, 404);
});

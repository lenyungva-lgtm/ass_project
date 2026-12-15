const Category = require("../models/Category");
const { readJsonFile, writeJsonFile } = require("../utils/jsonFile");

function createCategoryRepository(categoriesFile) {
  let categories = [];
  let writeQueue = Promise.resolve();

  async function initialize() {
    const storedCategories = await readJsonFile(categoriesFile);
    if (!Array.isArray(storedCategories)) {
      throw new Error(
        `Category store must contain a JSON array: ${categoriesFile}`,
      );
    }
    categories = storedCategories;
  }

  function getAll(type) {
    return type
      ? categories.filter((category) => category.type === type)
      : categories;
  }

  function add(validatedCategory) {
    const result = writeQueue.then(async () => {
      const category = Category.fromValidated(validatedCategory);
      const nextCategories = [...categories, category];
      await writeJsonFile(categoriesFile, nextCategories);
      categories = nextCategories;
      return category;
    });
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  function update(id, validatedCategory) {
    const result = writeQueue.then(async () => {
      const index = categories.findIndex((category) => category.id === id);
      if (index === -1) {
        return null;
      }

      const updated = { ...categories[index], ...validatedCategory };
      const nextCategories = categories.map((category, categoryIndex) =>
        categoryIndex === index ? updated : category,
      );
      await writeJsonFile(categoriesFile, nextCategories);
      categories = nextCategories;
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
      const index = categories.findIndex((category) => category.id === id);
      if (index === -1) {
        return null;
      }

      const deleted = categories[index];
      const nextCategories = categories.filter(
        (category) => category.id !== id,
      );
      await writeJsonFile(categoriesFile, nextCategories);
      categories = nextCategories;
      return deleted;
    });
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  return { initialize, getAll, add, update, remove };
}

module.exports = createCategoryRepository;

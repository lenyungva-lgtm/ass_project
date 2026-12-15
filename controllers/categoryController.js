const Category = require("../models/Category");

function createCategoryController(categoryRepository) {
  function getCategories(request, response) {
    const { type } = request.query;
    if (type && type !== "folder" && type !== "file") {
      return response
        .status(400)
        .json({ error: "Type must be folder or file." });
    }
    return response.json({ categories: categoryRepository.getAll(type) });
  }

  async function createCategory(request, response) {
    const validated = Category.validate(request.body);
    if (validated.error) {
      return response.status(400).json({ error: validated.error });
    }

    try {
      const category = await categoryRepository.add(validated.value);
      return response.status(201).json({ category });
    } catch (error) {
      console.error("Could not save category:", error);
      return response
        .status(500)
        .json({ error: "The category could not be saved." });
    }
  }

  async function updateCategory(request, response) {
    const validated = Category.validate(request.body);
    if (validated.error) {
      return response.status(400).json({ error: validated.error });
    }

    try {
      const category = await categoryRepository.update(
        request.params.id,
        validated.value,
      );
      if (!category) {
        return response.status(404).json({ error: "Category not found." });
      }
      return response.json({ category });
    } catch (error) {
      console.error("Could not update category:", error);
      return response
        .status(500)
        .json({ error: "The category could not be updated." });
    }
  }

  async function deleteCategory(request, response) {
    try {
      const category = await categoryRepository.remove(request.params.id);
      if (!category) {
        return response.status(404).json({ error: "Category not found." });
      }
      return response.json({ category, deleted: category });
    } catch (error) {
      console.error("Could not delete category:", error);
      return response
        .status(500)
        .json({ error: "The category could not be deleted." });
    }
  }

  return { getCategories, createCategory, updateCategory, deleteCategory };
}

module.exports = createCategoryController;

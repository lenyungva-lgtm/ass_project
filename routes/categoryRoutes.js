const express = require("express");

function createCategoryRouter(categoryController) {
  const router = express.Router();
  router.get("/", categoryController.getCategories);
  router.post("/", categoryController.createCategory);
  router.put("/:id", categoryController.updateCategory);
  router.delete("/:id", categoryController.deleteCategory);
  return router;
}

module.exports = createCategoryRouter;

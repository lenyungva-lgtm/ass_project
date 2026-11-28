const express = require("express");

function createBookRouter(bookController) {
  const router = express.Router();
  router.get("/", bookController.getBooks);
  router.post("/", bookController.createBook);
  router.put("/:id", bookController.updateBook);
  router.delete("/:id", bookController.deleteBook);
  return router;
}

module.exports = createBookRouter;

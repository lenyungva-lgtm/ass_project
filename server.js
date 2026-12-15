const express = require("express");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const createBookController = require("./controllers/bookController");
const createBookRepository = require("./repositories/sqlBookRepository");
const createBookRouter = require("./routes/bookRoutes");
const createCategoryController = require("./controllers/categoryController");
const createCategoryRepository = require("./repositories/categoryRepository");
const createCategoryRouter = require("./routes/categoryRoutes");

const app = express();
const port = Number(process.env.PORT) || 3001;
const frontendDirectory = path.join(__dirname, "..", "frontend");
const bookRepository = createBookRepository();
const bookController = createBookController(bookRepository);
const categoryRepository = createCategoryRepository();
const categoryController = createCategoryController(categoryRepository);

app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/books", createBookRouter(bookController));
app.use("/api/categories", createCategoryRouter(categoryController));

app.use(express.static(frontendDirectory));

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }
  if (error.type === "entity.parse.failed") {
    return response
      .status(400)
      .json({ error: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "Request body is too large." });
  }
  console.error("Unhandled server error:", error);
  return response.status(500).json({ error: "Internal server error." });
});

async function startServer() {
  await Promise.all([
    bookRepository.initialize(),
    categoryRepository.initialize(),
  ]);

  const server = app.listen(port, () => {
    console.log(`Catalog server listening at http://localhost:${port}`);
  });
  server.once("error", (error) => {
    console.error("Could not start the catalog server:", error);
    process.exitCode = 1;
  });
  return server;
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Could not start the catalog server:", error);
    process.exitCode = 1;
  });
}

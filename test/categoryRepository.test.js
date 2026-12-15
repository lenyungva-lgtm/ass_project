const assert = require("node:assert/strict");
const { mkdtemp, readFile, rm, writeFile } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const createCategoryRepository = require("../repositories/jsonCategoryRepository");

test("persists category CRUD operations and filters by type", async () => {
  const directory = await mkdtemp(
    path.join(os.tmpdir(), "category-repository-"),
  );
  const categoriesFile = path.join(directory, "categories.json");
  const repository = createCategoryRepository(categoriesFile);

  try {
    await writeFile(categoriesFile, "[]\n", "utf8");
    await repository.initialize();

    const folderCategory = await repository.add({
      type: "folder",
      name: "Research",
    });
    const fileCategory = await repository.add({
      type: "file",
      name: "Reports",
    });
    assert.deepEqual(repository.getAll("folder"), [folderCategory]);

    const updated = await repository.update(folderCategory.id, {
      type: "folder",
      name: "Archive",
    });
    assert.equal(updated.name, "Archive");
    assert.equal(
      await repository.update("missing", { type: "file", name: "Nope" }),
      null,
    );

    const deleted = await repository.remove(fileCategory.id);
    assert.equal(deleted.id, fileCategory.id);
    assert.equal(await repository.remove("missing"), null);
    assert.deepEqual(JSON.parse(await readFile(categoriesFile, "utf8")), [
      updated,
    ]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { readJsonFile, writeJsonFile } = require("../utils/jsonFile");

async function withTemporaryDirectory(run) {
  const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "hearthside-json-test-"),
  );
  try {
    await run(directory);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
}

test("reads and atomically replaces JSON files", async () => {
  await withTemporaryDirectory(async (directory) => {
    const filePath = path.join(directory, "books.json");
    const firstValue = [{ id: "book-1" }];
    const secondValue = [{ id: "book-2" }];

    await writeJsonFile(filePath, firstValue);
    assert.deepEqual(await readJsonFile(filePath), firstValue);

    await writeJsonFile(filePath, secondValue);
    assert.deepEqual(await readJsonFile(filePath), secondValue);
    assert.deepEqual(await fs.readdir(directory), ["books.json"]);
  });
});

test("reports invalid JSON with its file path", async () => {
  await withTemporaryDirectory(async (directory) => {
    const filePath = path.join(directory, "broken.json");
    await fs.writeFile(filePath, "{", "utf8");

    await assert.rejects(readJsonFile(filePath), (error) => {
      assert.match(error.message, /Invalid JSON/);
      assert.match(error.message, /broken\.json/);
      return true;
    });
  });
});

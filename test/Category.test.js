const assert = require("node:assert/strict");
const { test } = require("node:test");
const Category = require("../models/Category");

test("validates and normalizes folder and file category names", () => {
  assert.deepEqual(
    Category.validate({ type: "folder", name: "  Research  " }),
    {
      value: { type: "folder", name: "Research" },
    },
  );
  assert.deepEqual(Category.validate({ type: "file", name: "Reports" }), {
    value: { type: "file", name: "Reports" },
  });
});

test("rejects unsupported types and invalid names", () => {
  assert.match(
    Category.validate({ type: "other", name: "Research" }).error,
    /Type/,
  );
  assert.match(
    Category.validate({ type: "file", name: "  " }).error,
    /required/,
  );
  assert.match(
    Category.validate({ type: "folder", name: "x".repeat(81) }).error,
    /80 characters/,
  );
});

const { randomUUID } = require("node:crypto");

const types = new Set(["folder", "file"]);

class Category {
  static validate(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return { error: "Request body must be a JSON object." };
    }

    if (!types.has(input.type)) {
      return { error: "Type must be folder or file." };
    }
    if (typeof input.name !== "string") {
      return { error: "Name must be a string." };
    }

    const name = input.name.trim();
    if (name.length === 0) {
      return { error: "Name is required." };
    }
    if (name.length > 80) {
      return { error: "Name must be 80 characters or fewer." };
    }

    return { value: { type: input.type, name } };
  }

  static fromValidated(value) {
    return { id: randomUUID(), ...value };
  }
}

module.exports = Category;

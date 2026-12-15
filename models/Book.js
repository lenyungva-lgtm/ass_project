const { randomUUID } = require("node:crypto");

const formats = new Set(["Hardcover", "Paperback", "Digital"]);
const departments = new Set([
  "Computer Science",
  "Literature",
  "History",
  "Design",
  "អក្សរសាស្ត្រខ្មែរ",
  "កំណាព្យខ្មែរ",
  "រឿងព្រេងខ្មែរ",
  "ប្រវត្តិសាស្ត្រ",
]);
const covers = [
  "cover-sand",
  "cover-blue",
  "cover-rust",
  "cover-olive",
  "cover-plum",
  "cover-slate",
];

class Book {
  static validate(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return { error: "Request body must be a JSON object." };
    }

    const stringFields = [
      ["title", 120],
      ["author", 100],
      ["callNumber", 30],
      ["isbn", 20],
    ];
    const value = {};

    for (const [field, maxLength] of stringFields) {
      const raw = input[field] == null && field === "isbn" ? "" : input[field];
      if (typeof raw !== "string") {
        return { error: `${field} must be a string.` };
      }
      value[field] = raw.trim();
      if (field !== "isbn" && value[field].length === 0) {
        return { error: `${field} is required.` };
      }
      if (value[field].length > maxLength) {
        return { error: `${field} must be ${maxLength} characters or fewer.` };
      }
    }

    if (!formats.has(input.format)) {
      return { error: "Format must be Hardcover, Paperback, or Digital." };
    }
    if (!departments.has(input.department)) {
      return { error: "Choose a supported department." };
    }
    if (
      !Number.isInteger(input.copies) ||
      input.copies < 0 ||
      input.copies > 999
    ) {
      return { error: "Copies must be a whole number between 0 and 999." };
    }

    return {
      value: {
        ...value,
        format: input.format,
        department: input.department,
        copies: input.copies,
      },
    };
  }

  static fromValidated(value, sequence = 0) {
    const { title, ...details } = value;
    return {
      id: randomUUID(),
      title,
      ...details,
      status:
        details.copies === 0
          ? "Out of stock"
          : details.copies === 1
            ? "Low stock"
            : "Available",
      cover: covers[sequence % covers.length],
      initials: title
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => Array.from(part)[0])
        .join("")
        .toUpperCase(),
    };
  }

  static getStats(records) {
    return {
      totalTitles: records.length,
      availableCopies: records.reduce((total, book) => total + book.copies, 0),
      outOfStock: records.filter((book) => book.status === "Out of stock").length,
      needsAttention: records.filter((book) => book.status === "Low stock")
        .length,
    };
  }
}

module.exports = Book;

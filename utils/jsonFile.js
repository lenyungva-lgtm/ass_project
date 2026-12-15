const fs = require("node:fs/promises");
const { randomUUID } = require("node:crypto");

async function readJsonFile(filePath) {
  const content = await fs.readFile(filePath, "utf8");
  try {
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error.message}`);
  }
}

async function writeJsonFile(filePath, value) {
  const temporaryFile = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, {
      encoding: "utf8",
      flag: "wx",
    });
    await fs.rename(temporaryFile, filePath);
  } catch (error) {
    try {
      await fs.rm(temporaryFile, { force: true });
    } catch (cleanupError) {
      console.error(
        `Could not remove temporary JSON file ${temporaryFile}:`,
        cleanupError,
      );
    }
    throw error;
  }
}

module.exports = { readJsonFile, writeJsonFile };

const path = require("node:path");
const sql = require("mssql/msnodesqlv8");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const server = process.env.MSSQL_SERVER || "localhost\\MSSQLSERVER01";
const database = process.env.MSSQL_DATABASE || "LibraryCatalog";

const pool = new sql.ConnectionPool({
  connectionString: `Driver={ODBC Driver 18 for SQL Server};Server=${server};Database=${database};Trusted_Connection=yes;TrustServerCertificate=yes;`
});

async function getPool() {
  if (!pool.connected) {
    await pool.connect();
  }
  return pool;
}

async function closePool() {
  if (pool.connected) {
    await pool.close();
  }
}

module.exports = { sql, getPool, closePool, server, database };

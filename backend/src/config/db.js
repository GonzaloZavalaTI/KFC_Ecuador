const sql = require("mssql");

const dbConfig = {
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT || "1433", 10),
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === "true",
    trustServerCertificate: process.env.DB_TRUST_CERT === "true",
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 30000,
  requestTimeout: 30000,
};

let poolPromise = null;

function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .then((pool) => {
        console.log(
          `[${process.env.REGION}] Conectado a SQL Server -> ${dbConfig.database} (${dbConfig.server})`,
        );
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        console.error(
          `[${process.env.REGION}] Error de conexión SQL:`,
          err.message,
        );
        throw err;
      });
  }
  return poolPromise;
}

module.exports = { sql, getPool };

import "dotenv/config";
import pg from "pg"
const { Pool } = pg;

// create Postgresql connection Pool

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

// Handle unexpected idle-client errors
pool.on("error", (err) => {
    console.error("Unexpected database error:", err);
});

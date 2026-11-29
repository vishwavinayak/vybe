import { pool } from "../config/database.js"

// get all songs from postgresql

export const getAllSongs = async () => {
  const result = await pool.query(
    "SELECT * FROM songs ORDER BY id ASC"
  );
  return result.rows;
};


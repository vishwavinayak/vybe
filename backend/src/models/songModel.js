import { pool } from "../config/database.js"

// get all songs from postgresql

export const getAllSongs = async () => {
  const result = await pool.query(
    "SELECT * FROM songs ORDER BY id ASC"
  );
  return result.rows;
};



export const createSong = async (songData) => {
  const {
    title,
    artist,
    album,
    duration,
    cover_url,
    file_path
  } = songData;

  const query = `
    INSERT INTO songs
            (title, artist, album, duration, cover_url, file_path)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
  const values = [
    title,
    artist,
    album ?? null,
    duration,
    cover_url ?? null,
    file_path
  ];
  const result = await pool.query(query, values);
  return result.rows[0];

};



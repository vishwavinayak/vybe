import { pool } from "../config/database.js"

// get all songs from postgresql

export const getAllSongs = async () => {
  const result = await pool.query(
    "SELECT * FROM songs ORDER BY id ASC"
  );
  return result.rows;
};

// get song by ID
export const getSongById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM songs WHERE id = $1", [id]
  );
  return result.rows[0]
};

// create song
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

export const updateSong = async (id, songData) => {
    const {
        title,
        artist,
        album,
        duration,
        cover_url,
        file_path
    } = songData;

    const query = `
        UPDATE songs
        SET
            title = $1,
            artist = $2,
            album = $3,
            duration = $4,
            cover_url = $5,
            file_path = $6
        WHERE id = $7
        RETURNING *
    `;

    const values = [
        title,
        artist,
        album ?? null,
        duration,
        cover_url ?? null,
        file_path,
        id
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};


export const deleteSong = async (id) => {
    const result = await pool.query(
        "DELETE FROM songs WHERE id = $1 RETURNING *",
        [id]
    );

    return result.rows[0];
};
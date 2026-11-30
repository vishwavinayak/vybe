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


// SEARCH SONGS
export const searchSongs = async (searchTerm) => {
    const query = `
        SELECT *
        FROM songs
        WHERE title ILIKE $1
           OR artist ILIKE $1
        ORDER BY id ASC
    `;
    // ILIKE is case insensitive pattern matching so it will work even if it's upper/lower case
    const values = [`%${searchTerm}%`];

    const result = await pool.query(query, values);

    return result.rows;
};


// Pagination

export const getPaginatedSongs = async ({ // object destructuring
    page,
    limit,
    artist,
    sortBy,
    order
}) => {
    const allowedSortColumns = { // dynamic sql
        title: "title",
        artist: "artist",
        duration: "duration",
        created_at: "created_at"
    };

    const sortColumn = allowedSortColumns[sortBy] || "id";
    const sortOrder = order === "desc" ? "DESC" : "ASC"; // tenary operator

    const offset = (page - 1) * limit;

    const values = [];
    let whereClause = "";

    if (artist) {
        values.push(`%${artist}%`);
        whereClause = `WHERE artist ILIKE $${values.length}`;
    }

    values.push(limit);
    const limitPosition = values.length;

    values.push(offset);
    const offsetPosition = values.length;

    const query = `
        SELECT *
        FROM songs
        ${whereClause}
        ORDER BY ${sortColumn} ${sortOrder}
        LIMIT $${limitPosition}
        OFFSET $${offsetPosition}
    `;

    const result = await pool.query(query, values);

    // return result.rows;
    const countQuery = `
        SELECT COUNT(*) AS total
        FROM songs
        ${whereClause}
    `;
    
    const countValues = artist ? [`%${artist}%`] : [];
    
    const countResult = await pool.query(countQuery, countValues);
    
    return {
        songs: result.rows,
        total: Number(countResult.rows[0].total)
    };
};

CREATE TABLE IF NOT EXISTS songs (
    id SERIAL PRIMARY KEY,

    title VARCHAR(255) NOT NULL,
    artist VARCHAR(255) NOT NULL,
    album VARCHAR(255),

    duration INTEGER NOT NULL CHECK (duration > 0),

    cover_url TEXT,
    file_path TEXT NOT NULL,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

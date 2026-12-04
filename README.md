# Vybe

Vybe is a music-library API built with Node.js, Express, and PostgreSQL. It provides endpoints to create, browse, search, update, and delete song records. The `frontend/` directory is currently empty; the project currently contains the backend API only.

## Features

- REST API for song records
- Search songs by title or artist
- Paginated song listing with optional artist filtering and sorting
- MP3 uploads with metadata stored in PostgreSQL and audio files saved under `backend/uploads/`
- PostgreSQL connection health check

## Requirements

- Node.js (ES modules supported)
- npm
- PostgreSQL

## Getting started

1. Create a PostgreSQL database for Vybe.
2. Initialize its schema by running `backend/database/schema.sql` against that database. For example:

   ```sh
   psql -d vybe -f backend/database/schema.sql
   ```

   Replace `vybe` with your database name if you chose a different one.

3. Create `backend/.env` with your PostgreSQL connection settings:

   ```dotenv
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=your_postgres_user
   DB_PASSWORD=your_postgres_password
   DB_NAME=vybe
   PORT=3000
   ```

4. Install dependencies and start the backend:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

   For a non-development start, use `npm start`. The API listens on port `3000` by default; set `PORT` in `.env` to use another port.

## API

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Welcome message |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/db-test` | Test the PostgreSQL connection |
| `GET` | `/api/songs` | List all songs |
| `POST` | `/api/songs` | Add a song record with a `file_path` |
| `POST` | `/api/songs/upload` | Upload an MP3 and create its song record |
| `GET` | `/api/songs/search?q=term` | Search by title or artist |
| `GET` | `/api/songs/page` | Get a paginated song list |
| `GET` | `/api/songs/:id` | Get one song |
| `PUT` | `/api/songs/:id` | Replace a song's editable fields |
| `DELETE` | `/api/songs/:id` | Delete a song |

### Song fields

A song has the following fields:

- `title` (string, required)
- `artist` (string, required)
- `album` (string, optional)
- `duration` (positive integer, required; seconds)
- `cover_url` (string, optional)
- `file_path` (string, required)

Example request to add a song:

```sh
curl -X POST http://localhost:3000/api/songs \
  -H 'Content-Type: application/json' \
  -d '{"title":"Midnight City","artist":"M83","album":"Hurry Up, We're Dreaming","duration":244,"cover_url":"https://example.com/cover.jpg","file_path":"/music/midnight-city.mp3"}'
```

### Upload an MP3

Send a `multipart/form-data` request to `/api/songs/upload`. The audio file must use the `audio` field, have an `.mp3` extension and an `audio/mpeg` content type, and be no larger than 20 MB. Include `title`, `artist`, and positive integer `duration` (in seconds); `album` and `cover_url` are optional. The server assigns a unique filename, saves the file in `backend/uploads/`, and stores its relative path in the song record.

```sh
curl -X POST http://localhost:3000/api/songs/upload \\
  -F 'audio=@./midnight-city.mp3' \\
  -F 'title=Midnight City' \\
  -F 'artist=M83' \\
  -F 'album=Hurry Up, We Are Dreaming' \\
  -F 'duration=244' \\
  -F 'cover_url=https://example.com/cover.jpg'
```

### Pagination and filtering

`GET /api/songs/page` accepts these query parameters:

- `page` (default `1`)
- `limit` (default `10`, maximum `100`)
- `artist` (optional partial, case-insensitive match)
- `sortBy` (optional: `title`, `artist`, `duration`, or `created_at`; defaults to `id`)
- `order` (optional: `asc` or `desc`; defaults to `asc`)

Example: `/api/songs/page?page=2&limit=10&artist=M83&sortBy=title&order=desc`.

## Project structure

```text
backend/
  database/schema.sql     PostgreSQL songs table
  src/config/             Database connection
  src/controllers/         Request handlers
  src/middleware/          MP3 upload configuration
  src/models/               Database queries
  src/routes/               Song API routes
  src/server.js             Express app entry point
  uploads/                  Uploaded audio files (created automatically)
frontend/                   Reserved for the frontend
```

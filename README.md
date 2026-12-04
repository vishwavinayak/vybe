# Vybe

Vybe is a full-stack music player built with a React 19 + Vite frontend and a Node.js, Express 5, and PostgreSQL backend. You can upload MP3 files, browse and search your library, stream tracks in the built-in player, and delete songs.

## Tech Stack

- **Frontend:** React 19, Vite, CSS (`frontend/`)
- **Backend:** Node.js (ES modules), Express 5, Multer (`backend/`)
- **Database:** PostgreSQL (`pg`)

## Features

- **Music library UI:** Browse songs, search by title or artist (300 ms debounced search), and delete songs with automatic file cleanup
- **MP3 upload form:** File picker for `.mp3` files (up to 20 MB) with automatic browser-side duration detection and filename-based title pre-fill
- **Audio player:** Play/pause, previous/next track navigation, auto-advance on track end, seek bar, and volume control
- **REST API:** Full CRUD for song records, search, paginated listing with artist filtering and sorting, MP3 multipart uploads, and health/DB checks
- **File storage:** Uploaded MP3s are stored with UUID filenames in `backend/uploads/` and served at `/uploads/:file`

## Requirements

- Node.js (ES modules supported)
- npm
- PostgreSQL

## Getting Started

### 1. Set up PostgreSQL

Create a database and initialize the `songs` table using `backend/database/schema.sql`:

```sh
createdb vybe
psql -d vybe -f backend/database/schema.sql
```

Replace `vybe` with your database name if you choose a different one.

### 2. Configure and start the backend

Create `backend/.env` with your PostgreSQL connection settings:

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_NAME=vybe
PORT=3000
```

Install dependencies and start the API server:

```sh
cd backend
npm install
npm run dev
```

- `npm run dev` runs with `nodemon` for auto-reloading during development.
- `npm start` runs `node src/server.js`.
- The API listens on port `3000` by default (configurable via `PORT` in `backend/.env`).

### 3. Start the frontend

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). During development, `frontend/vite.config.js` proxies `/api` and `/uploads` requests to `http://localhost:3000`. If you change the backend `PORT`, update the proxy target in `frontend/vite.config.js`.

#### Frontend build & preview

```sh
cd frontend
npm run build    # Outputs production bundle to frontend/dist/
npm run preview  # Serves the production build locally
```

## API Reference

Base URL: `http://localhost:3000`

All JSON endpoints return a standard envelope containing `"success": true` (with `"data"`, and `"count"` / pagination metadata where applicable) or `"success": false` with a `"message"` on error.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Welcome message (plain text) |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/db-test` | Test the PostgreSQL connection |
| `GET` | `/api/songs` | List all songs (ordered by `id` ascending) |
| `POST` | `/api/songs` | Add a song record with a JSON body |
| `POST` | `/api/songs/upload` | Upload an MP3 (`multipart/form-data`) and create its record |
| `GET` | `/api/songs/search?q=term` | Case-insensitive search by title or artist (`q` required) |
| `GET` | `/api/songs/page` | Get a paginated, filtered, and sorted song list |
| `GET` | `/api/songs/:id` | Get a single song by ID |
| `PUT` | `/api/songs/:id` | Replace a song's editable fields |
| `DELETE` | `/api/songs/:id` | Delete a song record and its uploaded file in `uploads/` |
| `GET` | `/uploads/:file` | Stream an uploaded MP3 file |

### Song Fields

- `title` (string, required)
- `artist` (string, required)
- `album` (string, optional)
- `duration` (positive integer, required; in seconds)
- `cover_url` (string, optional)
- `file_path` (string, required)

Example request to add a song record directly:

```sh
curl -X POST http://localhost:3000/api/songs \
  -H 'Content-Type: application/json' \
  -d '{"title":"Midnight City","artist":"M83","album":"Hurry Up, We Are Dreaming","duration":244,"cover_url":"https://example.com/cover.jpg","file_path":"/music/midnight-city.mp3"}'
```

### Upload an MP3

Send a `multipart/form-data` request to `POST /api/songs/upload`:

- `audio` (file, required): Must have an `.mp3` extension (accepted MIME types: `audio/mpeg`, `audio/mp3`, `audio/mpeg3`, `audio/x-mpeg-3`, `application/octet-stream`), max size **20 MB**.
- `title` (string, required)
- `artist` (string, required)
- `duration` (positive integer in seconds, required)
- `album` (string, optional)
- `cover_url` (string, optional)

The server saves the file with a UUID filename under `backend/uploads/` and stores its relative path (`uploads/<uuid>.mp3`) in PostgreSQL.

```sh
curl -X POST http://localhost:3000/api/songs/upload \
  -F 'audio=@./midnight-city.mp3' \
  -F 'title=Midnight City' \
  -F 'artist=M83' \
  -F 'album=Hurry Up, We Are Dreaming' \
  -F 'duration=244' \
  -F 'cover_url=https://example.com/cover.jpg'
```

### Pagination and Filtering

`GET /api/songs/page` accepts the following query parameters:

- `page` (positive integer, default `1`, max `1000000`)
- `limit` (integer `1`–`100`, default `10`)
- `artist` (optional partial, case-insensitive match)
- `sortBy` (optional: `title`, `artist`, `duration`, or `created_at`; defaults to `id`)
- `order` (optional: `asc` or `desc`; defaults to `asc`)

Example:

```sh
curl "http://localhost:3000/api/songs/page?page=2&limit=10&artist=M83&sortBy=title&order=desc"
```

## Project Structure

```text
backend/
  database/schema.sql              PostgreSQL songs table schema
  src/
    config/database.js             PostgreSQL connection pool
    controllers/songControllers.js Request validation and handlers
    middleware/upload.js           Multer MP3 upload configuration and error handling
    models/songModel.js            SQL queries
    routes/songRoutes.js           Express router for /api/songs
    server.js                      Express app setup and server entry point
  uploads/                         Uploaded MP3 files (created automatically)

frontend/
  index.html                       HTML entry point
  vite.config.js                   Vite config and /api, /uploads dev proxy
  src/
    main.jsx                       React 19 entry point (StrictMode + createRoot)
    App.jsx                        Root component: library state, debounced search, delete, layout
    api.js                         Fetch wrapper, endpoint helpers, audio URL & time formatters
    index.css                      Application styles
    components/
      SongList.jsx                 Song grid, active highlight, play & delete actions
      UploadForm.jsx               MP3 upload form with client-side duration detection
      Player.jsx                   Audio element controls, seek bar, volume, next/previous
```

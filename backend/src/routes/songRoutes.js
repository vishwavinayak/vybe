import express from "express";

import { fetchAllSongs, addSong, fetchSongById, editSong, removeSong, searchSongsController, fetchPaginatedSongs,  uploadSong} from "../controllers/songControllers.js";

import { uploadAudio } from "../middleware/upload.js";


const router = express.Router();

// GET /api/songs
router.get("/", fetchAllSongs);

// POST /api/songs
router.post('/', addSong);

// Search songs
router.get("/search", searchSongsController);

// by page
router.get("/page", fetchPaginatedSongs);

// PUT /upload
router.post("/upload", uploadAudio, uploadSong);

// GET song by id
router.get("/:id", fetchSongById);

// UPDATE a song
router.put("/:id", editSong);

// DELETE a song
router.delete("/:id", removeSong);

export default router;


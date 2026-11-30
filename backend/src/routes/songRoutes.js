import express from "express";

import { fetchAllSongs, addSong, fetchSongById, editSong, removeSong, searchSongsController, fetchPaginatedSongs} from "../controllers/songControllers.js";

const router = express.Router();

// GET /api/songs
router.get("/", fetchAllSongs);

// POST /api/songs
router.post('/', addSong);

// Search songs
router.get("/search", searchSongsController);

// by page
router.get("/page", fetchPaginatedSongs);

// GET song by id
router.get("/:id", fetchSongById);

// UPDATE a song
router.put("/:id", editSong);

// DELETE a song
router.delete("/:id", removeSong);

export default router;


import express from "express";

import { fetchAllSongs, addSong, fetchSongById, editSong, removeSong} from "../controllers/songControllers.js";

const router = express.Router();

// GET /api/songs
router.get("/", fetchAllSongs);

// POST /api/songs
router.post('/', addSong);

// GET song by id
router.get("/:id", fetchSongById);

// UPDATE a song
router.put("/:id", editSong);

// DELETE a song
router.delete("/:id", removeSong);

export default router;


import express from "express";

import { fetchAllSongs, addSong } from "../controllers/songControllers.js";

const router = express.Router();

// GET /api/songs
router.get("/", fetchAllSongs);
// POST /api/songs
router.post('/', addSong)

export default router;


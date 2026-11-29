import express from "express";
import { fetchAllSongs } from "../controllers/songControllers.js";

const router = express.Router();

// GET /api/songs
router.get("/", fetchAllSongs);

export default router;


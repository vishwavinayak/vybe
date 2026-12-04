import { getAllSongs, createSong, getSongById, updateSong, deleteSong, searchSongs, getPaginatedSongs } from "../models/songModel.js";

import { unlink } from "fs/promises";
import path from "path";
import { uploadDir } from "../middleware/upload.js";

// ---------- helpers ----------

const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";

// Optional text fields: empty / missing -> null, otherwise must be a string
const optionalString = (value) => {
    if (value === undefined || value === null || value === "") return null;
    return typeof value === "string" ? value.trim() || null : undefined;
};

// Query params can arrive as arrays (?q=a&q=b); only accept a single string
const queryString = (value) => (typeof value === "string" ? value : undefined);

const parseId = (rawId) => {
    const id = Number(rawId);
    // Postgres SERIAL is a 32-bit integer
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
};

// Validate song metadata coming from a JSON body. Returns { error } or { song }.
const validateSongBody = (body) => {
    const { title, artist, album, duration, cover_url, file_path } = body ?? {};

    if (!isNonEmptyString(title) || !isNonEmptyString(artist) || !isNonEmptyString(file_path)) {
        return { error: "Title, artist and file_path are required and must be non-empty strings" };
    }

    if (!Number.isInteger(duration) || duration <= 0) {
        return { error: "Duration must be a positive integer" };
    }

    const cleanAlbum = optionalString(album);
    const cleanCover = optionalString(cover_url);
    if (cleanAlbum === undefined || cleanCover === undefined) {
        return { error: "Album and cover_url must be strings" };
    }

    return {
        song: {
            title: title.trim(),
            artist: artist.trim(),
            album: cleanAlbum,
            duration,
            cover_url: cleanCover,
            file_path: file_path.trim()
        }
    };
};

// Delete an uploaded audio file that belongs to a song (only files inside uploads/)
const removeUploadedFile = async (filePath) => {
    if (typeof filePath !== "string" || !filePath.startsWith("uploads/")) return;

    const absolutePath = path.resolve(uploadDir, path.basename(filePath));
    try {
        await unlink(absolutePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Failed to delete audio file:", error);
        }
    }
};

// ---------- controllers ----------

// GET /api/songs
export const fetchAllSongs = async (req, res) => {
    try {
        const songs = await getAllSongs();

        res.status(200).json({
            success: true,
            count: songs.length,
            data: songs
        });
    } catch (error) {
        console.error("Error fetching songs:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch songs"
        });
    }
};

// POST /api/songs
export const addSong = async (req, res) => {
    try {
        const { error, song } = validateSongBody(req.body);

        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const newSong = await createSong(song);

        res.status(201).json({
            success: true,
            message: "Song added successfully",
            data: newSong
        });
    } catch (error) {
        console.error("Error adding song:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add song"
        });
    }
};

// GET /api/songs/:id
export const fetchSongById = async (req, res) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({ success: false, message: "Invalid song ID" });
        }

        const song = await getSongById(id);

        if (!song) {
            return res.status(404).json({ success: false, message: "Song not found" });
        }

        res.status(200).json({ success: true, data: song });
    } catch (error) {
        console.error("Error fetching song:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch song"
        });
    }
};

// PUT /api/songs/:id
export const editSong = async (req, res) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({ success: false, message: "Invalid song ID" });
        }

        const { error, song } = validateSongBody(req.body);

        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const updatedSong = await updateSong(id, song);

        if (!updatedSong) {
            return res.status(404).json({ success: false, message: "Song not found" });
        }

        res.status(200).json({
            success: true,
            message: "Song updated successfully",
            data: updatedSong
        });
    } catch (error) {
        console.error("Error updating song:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update song"
        });
    }
};

// DELETE /api/songs/:id
export const removeSong = async (req, res) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({ success: false, message: "Invalid song ID" });
        }

        const deletedSong = await deleteSong(id);

        if (!deletedSong) {
            return res.status(404).json({ success: false, message: "Song not found" });
        }

        // Also remove the uploaded audio file from disk
        await removeUploadedFile(deletedSong.file_path);

        res.status(200).json({
            success: true,
            message: "Song deleted successfully",
            data: deletedSong
        });
    } catch (error) {
        console.error("Error deleting song:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete song"
        });
    }
};

// GET /api/songs/search?q=term
export const searchSongsController = async (req, res) => {
    try {
        const searchTerm = queryString(req.query.q);

        if (!searchTerm || !searchTerm.trim()) {
            return res.status(400).json({
                success: false,
                message: "Search query is required"
            });
        }

        const songs = await searchSongs(searchTerm.trim());

        res.status(200).json({
            success: true,
            count: songs.length,
            data: songs
        });
    } catch (error) {
        console.error("Error searching songs:", error);

        res.status(500).json({
            success: false,
            message: "Failed to search songs"
        });
    }
};

// GET /api/songs/page
export const fetchPaginatedSongs = async (req, res) => {
    try {
        const page = req.query.page === undefined ? 1 : Number(req.query.page);
        const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

        const artist = queryString(req.query.artist)?.trim() || undefined;
        const sortBy = queryString(req.query.sortBy) || "id";
        const order = (queryString(req.query.order) || "asc").toLowerCase();

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            page > 1000000 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer and limit must be between 1 and 100"
            });
        }

        if (!["asc", "desc"].includes(order)) {
            return res.status(400).json({
                success: false,
                message: "Order must be asc or desc"
            });
        }

        const { songs, total } = await getPaginatedSongs({ page, limit, artist, sortBy, order });

        res.status(200).json({
            success: true,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            count: songs.length,
            data: songs
        });
    } catch (error) {
        console.error("Error fetching paginated songs:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch songs"
        });
    }
};

// POST /api/songs/upload (multipart/form-data)
export const uploadSong = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an MP3 file"
            });
        }

        const { title, artist, album, duration, cover_url } = req.body ?? {};
        const songDuration = Number(duration);

        if (
            !isNonEmptyString(title) ||
            !isNonEmptyString(artist) ||
            !Number.isInteger(songDuration) ||
            songDuration <= 0
        ) {
            await removeUploadedFile(`uploads/${req.file.filename}`);

            return res.status(400).json({
                success: false,
                message: "Valid title, artist and duration are required"
            });
        }

        // Store relative file path in PostgreSQL
        const newSong = await createSong({
            title: title.trim(),
            artist: artist.trim(),
            album: optionalString(album) ?? null,
            duration: songDuration,
            cover_url: optionalString(cover_url) ?? null,
            file_path: `uploads/${req.file.filename}`
        });

        res.status(201).json({
            success: true,
            message: "Song uploaded successfully",
            data: newSong
        });
    } catch (error) {
        console.error("Error uploading song:", error);

        // Remove uploaded file if database insertion fails
        if (req.file) {
            await removeUploadedFile(`uploads/${req.file.filename}`);
        }

        res.status(500).json({
            success: false,
            message: "Failed to upload song"
        });
    }
};

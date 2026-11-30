import { getAllSongs , createSong, getSongById, updateSong, deleteSong } from "../models/songModel.js";


// GET all songs controller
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
      sucess: false,
      message: "Failed to fetch songs"
    });
  }
};

// POST song controller
export const addSong = async (req, res) => {
    try {
        const {
            title,
            artist,
            album,
            duration,
            cover_url,
            file_path
        } = req.body;

        // Validate required fields
        if (!title || !artist || !file_path || duration === undefined) {
            return res.status(400).json({
                success: false,
                message: "Title, artist, duration and file_path are required"
            });
        }

        // Validate duration
        if (!Number.isInteger(duration) || duration <= 0) {
            return res.status(400).json({
                success: false,
                message: "Duration must be a positive integer"
            });
        }

        const newSong = await createSong({
            title,
            artist,
            album,
            duration,
            cover_url,
            file_path
        });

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


// fetchSongById Controller
// GET /api/songs/:id
export const fetchSongById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const song = await getSongById(id);

        if (!song) {
            return res.status(404).json({
                success: false,
                message: "Song not found"
            });
        }

        res.status(200).json({
            success: true,
            data: song
        });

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
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const {
            title,
            artist,
            album,
            duration,
            cover_url,
            file_path
        } = req.body;

        if (!title || !artist || !file_path || duration === undefined) {
            return res.status(400).json({
                success: false,
                message: "Title, artist, duration and file_path are required"
            });
        }

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof artist !== "string" ||
            !artist.trim() ||
            typeof file_path !== "string" ||
            !file_path.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, artist and file_path must be non-empty strings"
            });
        }

        if (!Number.isInteger(duration) || duration <= 0) {
            return res.status(400).json({
                success: false,
                message: "Duration must be a positive integer"
            });
        }

        const updatedSong = await updateSong(id, {
            title: title.trim(),
            artist: artist.trim(),
            album,
            duration,
            cover_url,
            file_path: file_path.trim()
        });

        if (!updatedSong) {
            return res.status(404).json({
                success: false,
                message: "Song not found"
            });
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
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const deletedSong = await deleteSong(id);

        if (!deletedSong) {
            return res.status(404).json({
                success: false,
                message: "Song not found"
            });
        }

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
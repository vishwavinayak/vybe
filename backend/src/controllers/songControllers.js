import { getAllSongs , createSong } from "../models/songModel.js";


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



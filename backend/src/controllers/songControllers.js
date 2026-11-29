import { getAllSongs } from "../models/songModel.js";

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

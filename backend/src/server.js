
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import songRoutes from "./routes/songRoutes.js"
import { pool } from "./config/database.js";
import { uploadDir } from "./middleware/upload.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
    res.send("Welcome to Music-Player API");
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Music Player API is running"
    });
});

// Serve uploaded audio files (e.g. /uploads/<file>.mp3) so the frontend can play them
app.use("/uploads", express.static(uploadDir));

// Song routes 
app.use("/api/songs", songRoutes); // This is route mounting - whenever a req starts with /api/songs, pass it to the songRoutes router.


app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      success: true,
      message: "PostgreSQL connected successfully",
      time: result.rows[0].now
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({
                success: false,
                message: "Database connection failed"
            });
  }
  
});
// Unknown API routes -> JSON 404
app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

// Error handler: return JSON instead of an HTML stack trace (e.g. malformed JSON bodies)
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid JSON in request body" });
    }

    console.error("Unhandled error:", err);
    res.status(err.status || 500).json({ success: false, message: "Internal server error" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

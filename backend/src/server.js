
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import songRoutes from "./routes/songRoutes.js"
import { pool } from "./config/database.js";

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
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

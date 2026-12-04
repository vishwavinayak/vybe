import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

import { mkdirSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// upload directory: backend/uploads
const uploadDir = path.resolve(__dirname, "../../uploads");

mkdirSync(uploadDir, { recursive: true });

// config file storage

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
  const uniqueName = `${randomUUID()}.mp3`;
  cb(null, uniqueName);
  }
});

// Validate uploaded file
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  // curl and some clients send generic application/octet-stream for .mp3 files
  const allowedTypes = ["audio/mpeg", "audio/mp3", "audio/mpeg3", "audio/x-mpeg-3", "application/octet-stream"];

  if (extension === ".mp3" && allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only MP3 files are allowed"), false);
  }
};


const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20 MB
    }
});

// Handle Multer errors
export const uploadAudio = (req, res, next) => {
    upload.single("audio")(req, res, (error) => {
        if (error instanceof multer.MulterError) {
            return res.status(400).json({
                success: false,
                message: error.code === "LIMIT_FILE_SIZE"
                    ? "File size must not exceed 20 MB"
                    : error.message
            });
        }

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next();
    });
};

export { uploadDir };

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxy API and audio requests to the Express backend during development,
// so the app can use relative URLs like /api/songs and /uploads/x.mp3.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
      "/uploads": "http://localhost:3000"
    }
  }
});

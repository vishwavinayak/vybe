// All requests use relative URLs; Vite proxies /api and /uploads to the backend.
const API_BASE_URL = "/api/songs";

const request = async (url, options) => {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }

  return result.data;
};

export const getSongs = () => request(API_BASE_URL);

export const searchSongs = (query) =>
  request(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);

export const uploadSong = (formData) =>
  request(`${API_BASE_URL}/upload`, { method: "POST", body: formData });

export const deleteSong = (id) =>
  request(`${API_BASE_URL}/${id}`, { method: "DELETE" });

// Convert a stored file_path (e.g. "uploads/abc.mp3") into a playable URL
export const getAudioUrl = (song) => `/${song.file_path.replace(/^\/+/, "")}`;

export const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

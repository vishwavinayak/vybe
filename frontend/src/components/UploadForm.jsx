import { useState } from "react";
import { uploadSong } from "../api.js";

// Read an audio file's length (in seconds) in the browser
const readDuration = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(audio.duration) ? Math.max(1, Math.round(audio.duration)) : "");
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("");
    };
    audio.src = url;
  });

const emptyForm = { title: "", artist: "", album: "", duration: "" };

export default function UploadForm({ onUploaded }) {
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateField = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = async (e) => {
    const selected = e.target.files[0] || null;
    setFile(selected);
    setError("");
    if (!selected) return;

    const duration = await readDuration(selected);
    // Pre-fill the title from the filename if it's empty
    const name = selected.name.replace(/\.mp3$/i, "");
    setForm((prev) => ({ ...prev, duration, title: prev.title || name }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!file) return setError("Please choose an MP3 file.");
    if (!file.name.toLowerCase().endsWith(".mp3")) return setError("Only MP3 files are allowed.");
    if (file.size > 20 * 1024 * 1024) return setError("File size must not exceed 20 MB.");

    const formData = new FormData();
    formData.append("audio", file);
    Object.entries(form).forEach(([key, value]) => formData.append(key, String(value).trim()));

    setSubmitting(true);
    try {
      const song = await uploadSong(formData);
      setForm(emptyForm);
      setFile(null);
      onUploaded(song);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="upload-form" onSubmit={handleSubmit}>
      <h2>Upload a song</h2>

      <label>
        MP3 file
        <input type="file" accept=".mp3,audio/mpeg" onChange={handleFileChange} required />
      </label>
      <label>
        Title
        <input name="title" value={form.title} onChange={updateField} required />
      </label>
      <label>
        Artist
        <input name="artist" value={form.artist} onChange={updateField} required />
      </label>
      <label>
        Album (optional)
        <input name="album" value={form.album} onChange={updateField} />
      </label>
      <label>
        Duration (seconds)
        <input
          name="duration"
          type="number"
          min="1"
          step="1"
          value={form.duration}
          onChange={updateField}
          required
        />
      </label>

      {error && <p className="message error">{error}</p>}

      <button className="primary" type="submit" disabled={submitting}>
        {submitting ? "Uploading..." : "Upload"}
      </button>
    </form>
  );
}

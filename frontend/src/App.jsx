import { useCallback, useEffect, useRef, useState } from "react";
import { getSongs, searchSongs, deleteSong } from "./api.js";
import SongList from "./components/SongList.jsx";
import UploadForm from "./components/UploadForm.jsx";
import Player from "./components/Player.jsx";

export default function App() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);

  // Tracks the latest request so a slow, older search can't overwrite newer results
  const requestIdRef = useRef(0);

  const loadSongs = useCallback(async (searchTerm = "") => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");
    try {
      const data = searchTerm.trim() ? await searchSongs(searchTerm) : await getSongs();
      if (requestId === requestIdRef.current) setSongs(data);
    } catch (err) {
      if (requestId === requestIdRef.current) setError(err.message);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  // Debounced search: reload the list 300ms after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => loadSongs(query), 300);
    return () => clearTimeout(timer);
  }, [query, loadSongs]);

  const handleUploaded = (song) => {
    setShowUpload(false);
    setQuery("");
    setSongs((prev) => [...prev, song]);
  };

  const handleDelete = async (song) => {
    if (!window.confirm(`Delete "${song.title}"?`)) return;
    try {
      await deleteSong(song.id);
      setSongs((prev) => prev.filter((s) => s.id !== song.id));
      if (currentSong?.id === song.id) setCurrentSong(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Previous / next within the currently visible list
  const playRelative = (step) => {
    if (!currentSong || songs.length === 0) return;
    const index = songs.findIndex((s) => s.id === currentSong.id);
    const nextIndex = (index + step + songs.length) % songs.length;
    setCurrentSong(songs[nextIndex]);
  };

  return (
    <div className="app">
      <header className="top-bar">
        <h1 className="logo">Vybe</h1>
        <input
          className="search"
          type="search"
          placeholder="Search by title or artist"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="primary" onClick={() => setShowUpload((v) => !v)}>
          {showUpload ? "Close" : "+ Upload Song"}
        </button>
      </header>

      <main className="content">
        {showUpload && <UploadForm onUploaded={handleUploaded} />}

        <h2>{query.trim() ? `Results for "${query.trim()}"` : "Your Music"}</h2>

        {error && <p className="message error">{error}</p>}

        {loading ? (
          <p className="message">Loading songs...</p>
        ) : (
          <SongList
            songs={songs}
            currentSong={currentSong}
            onPlay={setCurrentSong}
            onDelete={handleDelete}
            emptyText={query.trim() ? "No songs match your search." : "No songs yet. Upload your first song!"}
          />
        )}
      </main>

      <Player
        song={currentSong}
        onPrevious={() => playRelative(-1)}
        onNext={() => playRelative(1)}
      />
    </div>
  );
}

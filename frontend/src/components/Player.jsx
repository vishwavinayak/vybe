import { useEffect, useRef, useState } from "react";
import { getAudioUrl, formatTime } from "../api.js";

export default function Player({ song, onPrevious, onNext }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [error, setError] = useState("");

  // Load and start playing whenever a new song is selected
  useEffect(() => {
    const audio = audioRef.current;
    setCurrentTime(0);
    setDuration(song?.duration || 0);
    setError("");

    if (!song) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      return;
    }

    audio.src = getAudioUrl(song);
    audio.play().catch((err) => {
      // AbortError just means another song was picked before this one started
      if (err.name !== "AbortError") setIsPlaying(false);
    });
  }, [song]);

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!song || error) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const seek = (e) => {
    const time = Number(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  return (
    <footer className="player">
      <audio
        ref={audioRef}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.target.duration)) setDuration(e.target.duration);
        }}
        onEnded={onNext}
        onError={() => {
          if (song) {
            setError("Audio file not available");
            setIsPlaying(false);
          }
        }}
      />

      <div className="song-info">
        <h4>{song ? song.title : "No song selected"}</h4>
        <p className={error ? "error" : ""}>
          {error || (song ? song.artist : "Select a song to play")}
        </p>
      </div>

      <div className="player-controls">
        <div className="control-buttons">
          <button onClick={onPrevious} disabled={!song} aria-label="Previous">⏮</button>
          <button
            className="play"
            onClick={togglePlay}
            disabled={!song || !!error}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "⏸" : "▶"}
          </button>
          <button onClick={onNext} disabled={!song} aria-label="Next">⏭</button>
        </div>

        <div className="progress">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={seek}
            disabled={!song || !!error}
            aria-label="Seek"
          />
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <label className="volume">
        Volume
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </label>
    </footer>
  );
}

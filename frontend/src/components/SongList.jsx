import { formatTime } from "../api.js";

export default function SongList({ songs, currentSong, onPlay, onDelete, emptyText }) {
  if (songs.length === 0) {
    return <p className="message">{emptyText}</p>;
  }

  return (
    <ul className="song-grid">
      {songs.map((song) => (
        <li
          key={song.id}
          className={`song-card ${currentSong?.id === song.id ? "active" : ""}`}
        >
          <button className="song-play" onClick={() => onPlay(song)} title={`Play ${song.title}`}>
            {song.cover_url ? (
              <img className="artwork" src={song.cover_url} alt="" />
            ) : (
              <div className="artwork">♪</div>
            )}
            <h3>{song.title}</h3>
            <p>{song.artist}{song.album ? ` · ${song.album}` : ""}</p>
            <span className="duration">{formatTime(song.duration)}</span>
          </button>
          <button className="delete" onClick={() => onDelete(song)} title="Delete song">
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

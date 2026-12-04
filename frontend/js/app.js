
import { getSongs } from "./api.js";

// Get the HTML element where songs will appear
const songList = document.getElementById("song-list");

// Display songs in the frontend
const renderSongs = (songs) => {

    // Clear existing content
    songList.replaceChildren();

    if (songs.length === 0) {
        songList.textContent = "No songs available. Upload your first song!";
        return;
    }

    songs.forEach((song) => {

        // Create a song card
        const card = document.createElement("div");
        card.classList.add("song-card");

        // Create artwork placeholder
        const artwork = document.createElement("div");
        artwork.classList.add("song-artwork");
        artwork.textContent = "♪";

        // Create song title
        const title = document.createElement("h3");
        title.textContent = song.title;

        // Create artist name
        const artist = document.createElement("p");
        artist.textContent = song.artist;

        // Add elements to the card
        card.append(artwork, title, artist);

        // Add card to the song list
        songList.appendChild(card);
    });
};


// Fetch songs when the application starts
const loadSongs = async () => {
    try {
        songList.textContent = "Loading songs...";

        const songs = await getSongs();

        renderSongs(songs);

    } catch (error) {
        console.error("Error loading songs:", error);

        songList.textContent = "Unable to load songs. Please try again.";
    }
};

loadSongs();

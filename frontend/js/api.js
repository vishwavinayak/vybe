const API_BASE_URL = "http://localhost:3000/api";

// Fetch all songs from the backend
export const getSongs = async () => {
    const response = await fetch(`${API_BASE_URL}/songs`);

    // Check whether the HTTP request succeeded
    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    // Convert JSON response into a JavaScript object
    const result = await response.json();

    if (!result.success) {
        throw new Error(result.message || "Failed to fetch songs");
    }

    return result.data;
};

import type { MoodType, EnergyLevel } from "@vibeverse/shared-types";

// ─── TYPES ───────────────────────────────────────────────────────────────────

export interface SpotifyTrack {
  name: string;
  artist: string;
  previewUrl: string | null;
  embedUri: string;
  trackId: string;
  albumArt: string;
}

interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface SpotifySearchResponse {
  tracks: {
    items: Array<{
      id: string;
      name: string;
      artists: Array<{ name: string }>;
      preview_url: string | null;
      album: {
        images: Array<{ url: string; height: number; width: number }>;
      };
    }>;
  };
}

// ─── TOKEN CACHE ─────────────────────────────────────────────────────────────

let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

// ─── MOOD TO SEARCH QUERY MAPPING ────────────────────────────────────────────

const MOOD_SEARCH_QUERIES: Record<MoodType, string[]> = {
  tired: ["chill sleep music", "relaxing ambient", "soft acoustic"],
  angry: ["aggressive rock", "heavy metal workout", "intense electronic"],
  motivated: ["workout hype EDM", "motivational hip hop", "power anthems"],
  heartbroken: ["sad love songs", "breakup ballads", "melancholy indie"],
  bored: ["upbeat pop hits", "fun dance music", "catchy summer songs"],
  lonely: ["late night indie sad", "introspective acoustic", "emotional piano"],
  happy: ["feel good pop", "happy upbeat songs", "positive vibes playlist"],
  anxious: ["calming instrumental", "stress relief music", "peaceful piano"],
  calm: ["lofi study beats", "ambient meditation", "peaceful acoustic"],
  excited: ["party dance hits", "high energy EDM", "celebration music"],
};

// Energy level modifiers for search queries
const ENERGY_MODIFIERS: Record<EnergyLevel, string> = {
  1: "slow peaceful",
  2: "gentle soft",
  3: "moderate",
  4: "upbeat energetic",
  5: "high energy intense",
};

// ─── SERVICE FUNCTIONS ───────────────────────────────────────────────────────

/**
 * Get Spotify access token using Client Credentials flow
 * Caches token in memory until expiry
 */
export async function getSpotifyToken(): Promise<string> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Spotify credentials not configured");
  }

  // Return cached token if still valid (with 60s buffer)
  if (cachedToken && Date.now() < tokenExpiresAt - 60000) {
    return cachedToken;
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get Spotify token: ${error}`);
  }

  const data: SpotifyTokenResponse = await response.json();

  // Cache the token
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;

  return data.access_token;
}

/**
 * Build search query based on mood and energy level
 */
export function buildSearchQuery(mood: MoodType, energy: EnergyLevel): string {
  const moodQueries = MOOD_SEARCH_QUERIES[mood];
  const randomQuery = moodQueries[Math.floor(Math.random() * moodQueries.length)];
  const energyModifier = ENERGY_MODIFIERS[energy];

  return `${randomQuery} ${energyModifier}`;
}

/**
 * Search Spotify for tracks matching the mood and energy level
 */
export async function searchSpotifyTracks(
  mood: MoodType,
  energy: EnergyLevel = 3,
  limit: number = 5
): Promise<SpotifyTrack[]> {
  const token = await getSpotifyToken();
  const query = buildSearchQuery(mood, energy);

  const searchParams = new URLSearchParams({
    q: query,
    type: "track",
    limit: String(limit),
    market: "US",
  });

  const response = await fetch(
    `https://api.spotify.com/v1/search?${searchParams}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Spotify search failed: ${error}`);
  }

  const data: SpotifySearchResponse = await response.json();

  return data.tracks.items.map((track) => ({
    trackId: track.id,
    name: track.name,
    artist: track.artists.map((a) => a.name).join(", "),
    previewUrl: track.preview_url,
    embedUri: `https://open.spotify.com/embed/track/${track.id}`,
    albumArt:
      track.album.images.find((img) => img.height === 300)?.url ||
      track.album.images[0]?.url ||
      "",
  }));
}

/**
 * Get tracks for a mood session (with fallback for missing credentials)
 */
export async function getTracksForMood(
  mood: MoodType,
  energy: EnergyLevel = 3
): Promise<{ tracks: SpotifyTrack[]; source: "spotify" | "fallback" }> {
  try {
    const tracks = await searchSpotifyTracks(mood, energy, 5);
    return { tracks, source: "spotify" };
  } catch (error) {
    console.warn("Spotify search failed, using fallback:", error);
    return { tracks: getFallbackTracks(mood), source: "fallback" };
  }
}

/**
 * Fallback tracks when Spotify is unavailable
 * These are curated playlists that match each mood
 */
function getFallbackTracks(mood: MoodType): SpotifyTrack[] {
  const fallbackPlaylists: Record<MoodType, SpotifyTrack[]> = {
    tired: [
      {
        trackId: "5HNCy40Ni5BZJFw1TKzRsC",
        name: "Weightless",
        artist: "Marconi Union",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/5HNCy40Ni5BZJFw1TKzRsC",
        albumArt: "",
      },
    ],
    angry: [
      {
        trackId: "5W8YXBz9MTIDyrpYaCg2Ky",
        name: "Killing In The Name",
        artist: "Rage Against The Machine",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/5W8YXBz9MTIDyrpYaCg2Ky",
        albumArt: "",
      },
    ],
    motivated: [
      {
        trackId: "7GhIk7Il098yCjg4BQjzvb",
        name: "Eye of the Tiger",
        artist: "Survivor",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/7GhIk7Il098yCjg4BQjzvb",
        albumArt: "",
      },
    ],
    heartbroken: [
      {
        trackId: "3YRCqOhFifThpSRFJ1VWFM",
        name: "Someone Like You",
        artist: "Adele",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/3YRCqOhFifThpSRFJ1VWFM",
        albumArt: "",
      },
    ],
    bored: [
      {
        trackId: "32OlwWuMpZ6b0aN2RZOeMS",
        name: "Uptown Funk",
        artist: "Mark Ronson ft. Bruno Mars",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/32OlwWuMpZ6b0aN2RZOeMS",
        albumArt: "",
      },
    ],
    lonely: [
      {
        trackId: "4gMgiXfqyzZLMhsksGmbQV",
        name: "Another Love",
        artist: "Tom Odell",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/4gMgiXfqyzZLMhsksGmbQV",
        albumArt: "",
      },
    ],
    happy: [
      {
        trackId: "60nZcImufyMA1MKQY3dcCH",
        name: "Happy",
        artist: "Pharrell Williams",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/60nZcImufyMA1MKQY3dcCH",
        albumArt: "",
      },
    ],
    anxious: [
      {
        trackId: "1BxfuPKGuaTgP7aM0Bbdwr",
        name: "Clair de Lune",
        artist: "Claude Debussy",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/1BxfuPKGuaTgP7aM0Bbdwr",
        albumArt: "",
      },
    ],
    calm: [
      {
        trackId: "3aDyHzV3P3cDQdWVKqRLoS",
        name: "Lofi Study",
        artist: "Lofi Fruits Music",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/3aDyHzV3P3cDQdWVKqRLoS",
        albumArt: "",
      },
    ],
    excited: [
      {
        trackId: "0VjIjW4GlUZAMYd2vXMi3b",
        name: "Blinding Lights",
        artist: "The Weeknd",
        previewUrl: null,
        embedUri: "https://open.spotify.com/embed/track/0VjIjW4GlUZAMYd2vXMi3b",
        albumArt: "",
      },
    ],
  };

  return fallbackPlaylists[mood] || [];
}

// For testing - reset token cache
export function resetTokenCache(): void {
  cachedToken = null;
  tokenExpiresAt = 0;
}

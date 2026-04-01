import {
  getSpotifyToken,
  searchSpotifyTracks,
  buildSearchQuery,
  getTracksForMood,
  resetTokenCache,
} from "../../../apps/server/src/services/spotify.service";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Store original env
const originalEnv = process.env;

beforeEach(() => {
  jest.clearAllMocks();
  resetTokenCache();
  process.env = {
    ...originalEnv,
    SPOTIFY_CLIENT_ID: "test-client-id",
    SPOTIFY_CLIENT_SECRET: "test-client-secret",
  };
});

afterEach(() => {
  process.env = originalEnv;
});

// ─── buildSearchQuery ─────────────────────────────────────────────────────────

describe("buildSearchQuery", () => {
  it("should return a query string containing mood-related keywords", () => {
    const query = buildSearchQuery("calm", 3);
    expect(typeof query).toBe("string");
    expect(query.length).toBeGreaterThan(5);
  });

  it("should include energy modifier for low energy", () => {
    const query = buildSearchQuery("tired", 1);
    expect(query).toContain("slow peaceful");
  });

  it("should include energy modifier for high energy", () => {
    const query = buildSearchQuery("excited", 5);
    expect(query).toContain("high energy intense");
  });

  it("should work for all mood types", () => {
    const moods = [
      "tired", "angry", "motivated", "heartbroken", "bored",
      "lonely", "happy", "anxious", "calm", "excited",
    ] as const;

    moods.forEach((mood) => {
      const query = buildSearchQuery(mood, 3);
      expect(query.length).toBeGreaterThan(0);
    });
  });
});

// ─── getSpotifyToken ──────────────────────────────────────────────────────────

describe("getSpotifyToken", () => {
  it("should fetch token from Spotify API", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        access_token: "test-token-123",
        token_type: "Bearer",
        expires_in: 3600,
      }),
    });

    const token = await getSpotifyToken();

    expect(token).toBe("test-token-123");
    expect(mockFetch).toHaveBeenCalledWith(
      "https://accounts.spotify.com/api/token",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/x-www-form-urlencoded",
        }),
        body: "grant_type=client_credentials",
      })
    );
  });

  it("should cache the token and reuse it", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        access_token: "cached-token",
        token_type: "Bearer",
        expires_in: 3600,
      }),
    });

    // First call - fetches from API
    const token1 = await getSpotifyToken();
    // Second call - should use cache
    const token2 = await getSpotifyToken();

    expect(token1).toBe("cached-token");
    expect(token2).toBe("cached-token");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("should throw error when credentials are missing", async () => {
    process.env.SPOTIFY_CLIENT_ID = undefined;
    process.env.SPOTIFY_CLIENT_SECRET = undefined;

    await expect(getSpotifyToken()).rejects.toThrow(
      "Spotify credentials not configured"
    );
  });

  it("should throw error when API returns error", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      text: async () => "Invalid credentials",
    });

    await expect(getSpotifyToken()).rejects.toThrow(
      "Failed to get Spotify token"
    );
  });
});

// ─── searchSpotifyTracks ──────────────────────────────────────────────────────

describe("searchSpotifyTracks", () => {
  beforeEach(() => {
    // Mock token fetch
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        access_token: "test-token",
        token_type: "Bearer",
        expires_in: 3600,
      }),
    });
  });

  const mockSpotifyResponse = {
    tracks: {
      items: [
        {
          id: "track-1",
          name: "Chill Vibes",
          artists: [{ name: "Artist One" }],
          preview_url: "https://preview.spotify.com/track-1",
          album: {
            images: [
              { url: "https://album.art/300", height: 300, width: 300 },
              { url: "https://album.art/64", height: 64, width: 64 },
            ],
          },
        },
        {
          id: "track-2",
          name: "Calm Waters",
          artists: [{ name: "Artist Two" }, { name: "Artist Three" }],
          preview_url: null,
          album: {
            images: [{ url: "https://album.art/large", height: 640, width: 640 }],
          },
        },
      ],
    },
  };

  it("should search and return formatted tracks", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockSpotifyResponse,
    });

    const tracks = await searchSpotifyTracks("calm", 3, 5);

    expect(tracks).toHaveLength(2);
    expect(tracks[0]).toEqual({
      trackId: "track-1",
      name: "Chill Vibes",
      artist: "Artist One",
      previewUrl: "https://preview.spotify.com/track-1",
      embedUri: "https://open.spotify.com/embed/track/track-1",
      albumArt: "https://album.art/300",
    });
    expect(tracks[1].artist).toBe("Artist Two, Artist Three");
    expect(tracks[1].previewUrl).toBeNull();
  });

  it("should throw error when search fails", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      text: async () => "Search failed",
    });

    await expect(searchSpotifyTracks("calm")).rejects.toThrow(
      "Spotify search failed"
    );
  });
});

// ─── getTracksForMood ─────────────────────────────────────────────────────────

describe("getTracksForMood", () => {
  it("should return fallback tracks when API fails", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    const result = await getTracksForMood("calm", 3);

    expect(result.source).toBe("fallback");
    expect(result.tracks.length).toBeGreaterThan(0);
  });

  it("should return spotify tracks when API succeeds", async () => {
    // Token fetch
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        access_token: "test-token",
        token_type: "Bearer",
        expires_in: 3600,
      }),
    });

    // Search fetch
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        tracks: {
          items: [
            {
              id: "real-track",
              name: "Real Song",
              artists: [{ name: "Real Artist" }],
              preview_url: null,
              album: { images: [{ url: "https://art.com/img", height: 300, width: 300 }] },
            },
          ],
        },
      }),
    });

    const result = await getTracksForMood("happy", 4);

    expect(result.source).toBe("spotify");
    expect(result.tracks[0].name).toBe("Real Song");
  });

  it("should return fallback for all moods", async () => {
    const moods = [
      "tired", "angry", "motivated", "heartbroken", "bored",
      "lonely", "happy", "anxious", "calm", "excited",
    ] as const;

    for (const mood of moods) {
      resetTokenCache();
      mockFetch.mockRejectedValueOnce(new Error("API down"));
      
      const result = await getTracksForMood(mood);
      
      expect(result.source).toBe("fallback");
      expect(result.tracks.length).toBeGreaterThan(0);
    }
  });
});

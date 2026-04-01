import {
  buildYouTubeQuery,
  searchYouTubeVideos,
  getVideosForMood,
} from "../../../apps/server/src/services/youtube.service";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

const mockFetch = jest.fn();
global.fetch = mockFetch;

const originalEnv = process.env;

beforeEach(() => {
  jest.clearAllMocks();
  process.env = {
    ...originalEnv,
    YOUTUBE_API_KEY: "test-youtube-api-key",
  };
});

afterEach(() => {
  process.env = originalEnv;
});

// ─── buildYouTubeQuery ────────────────────────────────────────────────────────

describe("buildYouTubeQuery", () => {
  it("should return a query string for each mood", () => {
    const moods = [
      "tired", "angry", "motivated", "heartbroken", "bored",
      "lonely", "happy", "anxious", "calm", "excited",
    ] as const;

    moods.forEach((mood) => {
      const query = buildYouTubeQuery(mood);
      expect(typeof query).toBe("string");
      expect(query.length).toBeGreaterThan(5);
    });
  });

  it("should return music-related queries", () => {
    const query = buildYouTubeQuery("calm");
    expect(query.toLowerCase()).toMatch(/music|lofi|meditation|piano|peaceful/);
  });
});

// ─── searchYouTubeVideos ──────────────────────────────────────────────────────

describe("searchYouTubeVideos", () => {
  const mockYouTubeResponse = {
    items: [
      {
        id: { videoId: "video-1" },
        snippet: {
          title: "Relaxing Music Video",
          channelTitle: "Chill Channel",
          thumbnails: {
            high: { url: "https://thumb.yt/high.jpg" },
            medium: { url: "https://thumb.yt/medium.jpg" },
            default: { url: "https://thumb.yt/default.jpg" },
          },
        },
      },
      {
        id: { videoId: "video-2" },
        snippet: {
          title: "Calm Vibes",
          channelTitle: "Vibes TV",
          thumbnails: {
            medium: { url: "https://thumb.yt/v2-medium.jpg" },
            default: { url: "https://thumb.yt/v2-default.jpg" },
          },
        },
      },
    ],
  };

  it("should search and return formatted videos", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockYouTubeResponse,
    });

    const videos = await searchYouTubeVideos("calm", 3);

    expect(videos).toHaveLength(2);
    expect(videos[0]).toEqual({
      videoId: "video-1",
      title: "Relaxing Music Video",
      channelTitle: "Chill Channel",
      thumbnailUrl: "https://thumb.yt/high.jpg",
      embedUrl: "https://www.youtube.com/embed/video-1?autoplay=0&rel=0",
    });
    expect(videos[1].thumbnailUrl).toBe("https://thumb.yt/v2-medium.jpg");
  });

  it("should call YouTube API with correct parameters", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: [] }),
    });

    await searchYouTubeVideos("happy", 5);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("https://www.googleapis.com/youtube/v3/search")
    );
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("key=test-youtube-api-key")
    );
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("maxResults=5")
    );
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("type=video")
    );
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("videoEmbeddable=true")
    );
  });

  it("should throw error when API key is missing", async () => {
    process.env.YOUTUBE_API_KEY = undefined;

    await expect(searchYouTubeVideos("calm")).rejects.toThrow(
      "YouTube API key not configured"
    );
  });

  it("should throw error when API returns error", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      text: async () => "Quota exceeded",
    });

    await expect(searchYouTubeVideos("calm")).rejects.toThrow(
      "YouTube search failed"
    );
  });
});

// ─── getVideosForMood ─────────────────────────────────────────────────────────

describe("getVideosForMood", () => {
  it("should return fallback videos when API fails", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    const result = await getVideosForMood("calm");

    expect(result.source).toBe("fallback");
    expect(result.videos.length).toBeGreaterThan(0);
    expect(result.videos[0]).toHaveProperty("videoId");
    expect(result.videos[0]).toHaveProperty("embedUrl");
  });

  it("should return youtube videos when API succeeds", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        items: [
          {
            id: { videoId: "real-video" },
            snippet: {
              title: "Real Video Title",
              channelTitle: "Real Channel",
              thumbnails: {
                high: { url: "https://real.thumbnail.jpg" },
              },
            },
          },
        ],
      }),
    });

    const result = await getVideosForMood("happy");

    expect(result.source).toBe("youtube");
    expect(result.videos[0].title).toBe("Real Video Title");
  });

  it("should return fallback for all moods when API is down", async () => {
    const moods = [
      "tired", "angry", "motivated", "heartbroken", "bored",
      "lonely", "happy", "anxious", "calm", "excited",
    ] as const;

    for (const mood of moods) {
      mockFetch.mockRejectedValueOnce(new Error("API down"));
      
      const result = await getVideosForMood(mood);
      
      expect(result.source).toBe("fallback");
      expect(result.videos.length).toBeGreaterThan(0);
    }
  });
});

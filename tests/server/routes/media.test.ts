import request from "supertest";
import express from "express";
import { mediaRouter } from "../../../apps/server/src/routes/media";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/services/spotify.service", () => ({
  getTracksForMood: jest.fn(),
}));

jest.mock("../../../apps/server/src/services/youtube.service", () => ({
  getVideosForMood: jest.fn(),
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { getTracksForMood } from "../../../apps/server/src/services/spotify.service";
import { getVideosForMood } from "../../../apps/server/src/services/youtube.service";

const mockGetTracksForMood = getTracksForMood as jest.MockedFunction<typeof getTracksForMood>;
const mockGetVideosForMood = getVideosForMood as jest.MockedFunction<typeof getVideosForMood>;

const app = express();
app.use(express.json());
app.use("/api/media", mediaRouter);
app.use(errorHandler);

const mockSpotifyTracks = [
  {
    trackId: "track-1",
    name: "Chill Vibes",
    artist: "Lo-Fi Artist",
    albumArt: "https://example.com/album1.jpg",
    embedUri: "https://open.spotify.com/embed/track/track-1",
    previewUrl: "https://example.com/preview1.mp3",
  },
  {
    trackId: "track-2",
    name: "Peaceful Mind",
    artist: "Ambient Artist",
    albumArt: "https://example.com/album2.jpg",
    embedUri: "https://open.spotify.com/embed/track/track-2",
    previewUrl: null,
  },
];

const mockYouTubeVideos = [
  {
    videoId: "video-1",
    title: "Relaxing Music for Stress Relief",
    channelTitle: "Meditation Channel",
    thumbnailUrl: "https://i.ytimg.com/vi/video-1/hqdefault.jpg",
    embedUrl: "https://www.youtube.com/embed/video-1?autoplay=0&rel=0",
  },
  {
    videoId: "video-2",
    title: "Calming Nature Sounds",
    channelTitle: "Nature Sounds",
    thumbnailUrl: "https://i.ytimg.com/vi/video-2/hqdefault.jpg",
    embedUrl: "https://www.youtube.com/embed/video-2?autoplay=0&rel=0",
  },
];

// ─── GET /api/media/spotify ──────────────────────────────────────────────────

describe("GET /api/media/spotify", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with tracks for valid mood", async () => {
    mockGetTracksForMood.mockResolvedValue({
      tracks: mockSpotifyTracks,
      source: "spotify",
    });

    const res = await request(app).get("/api/media/spotify?mood=calm");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("tracks");
    expect(res.body.tracks).toHaveLength(2);
    expect(res.body.mood).toBe("calm");
    expect(res.body.source).toBe("spotify");
  });

  it("should use default energy level of 3 when not provided", async () => {
    mockGetTracksForMood.mockResolvedValue({
      tracks: mockSpotifyTracks,
      source: "spotify",
    });

    const res = await request(app).get("/api/media/spotify?mood=happy");

    expect(res.status).toBe(200);
    expect(res.body.energy).toBe(3);
    expect(mockGetTracksForMood).toHaveBeenCalledWith("happy", 3);
  });

  it("should accept custom energy level", async () => {
    mockGetTracksForMood.mockResolvedValue({
      tracks: mockSpotifyTracks,
      source: "spotify",
    });

    const res = await request(app).get("/api/media/spotify?mood=excited&energy=5");

    expect(res.status).toBe(200);
    expect(res.body.energy).toBe(5);
    expect(mockGetTracksForMood).toHaveBeenCalledWith("excited", 5);
  });

  it("should return tracks from fallback when API fails", async () => {
    mockGetTracksForMood.mockResolvedValue({
      tracks: mockSpotifyTracks,
      source: "fallback",
    });

    const res = await request(app).get("/api/media/spotify?mood=tired");

    expect(res.status).toBe(200);
    expect(res.body.source).toBe("fallback");
    expect(res.body.tracks).toHaveLength(2);
  });

  it("should return 400 when mood is missing", async () => {
    const res = await request(app).get("/api/media/spotify");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid parameters");
  });

  it("should return 400 for invalid mood value", async () => {
    const res = await request(app).get("/api/media/spotify?mood=invalid_mood");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid parameters");
  });

  it("should return 400 for energy level out of range (too high)", async () => {
    const res = await request(app).get("/api/media/spotify?mood=calm&energy=10");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid parameters");
  });

  it("should return 400 for energy level out of range (too low)", async () => {
    const res = await request(app).get("/api/media/spotify?mood=calm&energy=0");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid parameters");
  });

  it("should handle all valid mood types", async () => {
    const validMoods = [
      "tired",
      "angry",
      "motivated",
      "heartbroken",
      "bored",
      "lonely",
      "happy",
      "anxious",
      "calm",
      "excited",
    ];

    mockGetTracksForMood.mockResolvedValue({
      tracks: mockSpotifyTracks,
      source: "spotify",
    });

    for (const mood of validMoods) {
      const res = await request(app).get(`/api/media/spotify?mood=${mood}`);
      expect(res.status).toBe(200);
      expect(res.body.mood).toBe(mood);
    }
  });
});

// ─── GET /api/media/youtube ──────────────────────────────────────────────────

describe("GET /api/media/youtube", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with videos for valid mood", async () => {
    mockGetVideosForMood.mockResolvedValue({
      videos: mockYouTubeVideos,
      source: "youtube",
    });

    const res = await request(app).get("/api/media/youtube?mood=calm");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("videos");
    expect(res.body.videos).toHaveLength(2);
    expect(res.body.mood).toBe("calm");
    expect(res.body.source).toBe("youtube");
  });

  it("should call getVideosForMood with correct mood", async () => {
    mockGetVideosForMood.mockResolvedValue({
      videos: mockYouTubeVideos,
      source: "youtube",
    });

    await request(app).get("/api/media/youtube?mood=anxious");

    expect(mockGetVideosForMood).toHaveBeenCalledWith("anxious");
  });

  it("should return videos from fallback when API fails", async () => {
    mockGetVideosForMood.mockResolvedValue({
      videos: mockYouTubeVideos,
      source: "fallback",
    });

    const res = await request(app).get("/api/media/youtube?mood=lonely");

    expect(res.status).toBe(200);
    expect(res.body.source).toBe("fallback");
    expect(res.body.videos).toHaveLength(2);
  });

  it("should return 400 when mood is missing", async () => {
    const res = await request(app).get("/api/media/youtube");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid parameters");
  });

  it("should return 400 for invalid mood value", async () => {
    const res = await request(app).get("/api/media/youtube?mood=not_a_mood");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid parameters");
  });

  it("should handle all valid mood types", async () => {
    const validMoods = [
      "tired",
      "angry",
      "motivated",
      "heartbroken",
      "bored",
      "lonely",
      "happy",
      "anxious",
      "calm",
      "excited",
    ];

    mockGetVideosForMood.mockResolvedValue({
      videos: mockYouTubeVideos,
      source: "youtube",
    });

    for (const mood of validMoods) {
      const res = await request(app).get(`/api/media/youtube?mood=${mood}`);
      expect(res.status).toBe(200);
      expect(res.body.mood).toBe(mood);
    }
  });
});

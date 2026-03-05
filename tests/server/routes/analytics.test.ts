import request from "supertest";
import express from "express";
import { analyticsRouter } from "../../../apps/server/src/routes/analytics";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/lib/prisma", () => ({
  prisma: {
    moodHistory: {
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    profile: {
      findUnique: jest.fn(),
    },
    roomParticipant: {
      count: jest.fn(),
    },
    moodSession: {
      count: jest.fn(),
    },
    user: {
      count: jest.fn(),
    },
    room: {
      count: jest.fn(),
    },
  },
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { prisma } from "../../../apps/server/src/lib/prisma";

const app = express();
app.use(express.json());
app.use("/api/analytics", analyticsRouter);
app.use(errorHandler);

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

// ─── GET /api/analytics/user/:userId ─────────────────────────────────────────

describe("GET /api/analytics/user/:userId", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with full analytics shape", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([
      { mood: "calm", energyLevel: 3, createdAt: new Date("2026-01-01") },
      { mood: "happy", energyLevel: 4, createdAt: new Date("2026-01-02") },
      { mood: "calm", energyLevel: 2, createdAt: new Date("2026-01-03") },
    ]);
    (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue({
      xp: 200,
      level: 3,
      currentStreak: 7,
    });
    (mockPrisma.roomParticipant.count as jest.Mock).mockResolvedValue(5);
    // First call = completedCount, second = totalCount
    (mockPrisma.moodSession.count as jest.Mock)
      .mockResolvedValueOnce(8)
      .mockResolvedValueOnce(10);

    const res = await request(app).get("/api/analytics/user/user-1");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("moodTrend");
    expect(res.body).toHaveProperty("mostFrequentMood");
    expect(res.body).toHaveProperty("sessionCompletionRate");
    expect(res.body).toHaveProperty("totalSessions");
    expect(res.body).toHaveProperty("totalRoomsJoined");
    expect(res.body).toHaveProperty("currentStreak");
    expect(res.body).toHaveProperty("xp");
    expect(res.body).toHaveProperty("level");
  });

  it("should compute mostFrequentMood correctly", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([
      { mood: "calm", energyLevel: 3, createdAt: new Date() },
      { mood: "calm", energyLevel: 3, createdAt: new Date() },
      { mood: "happy", energyLevel: 4, createdAt: new Date() },
    ]);
    (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.roomParticipant.count as jest.Mock).mockResolvedValue(0);
    (mockPrisma.moodSession.count as jest.Mock).mockResolvedValue(0);

    const res = await request(app).get("/api/analytics/user/user-1");

    expect(res.body.mostFrequentMood).toBe("calm");
  });

  it("should default mostFrequentMood to 'calm' when no history", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([]);
    (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.roomParticipant.count as jest.Mock).mockResolvedValue(0);
    (mockPrisma.moodSession.count as jest.Mock).mockResolvedValue(0);

    const res = await request(app).get("/api/analytics/user/user-1");

    expect(res.body.mostFrequentMood).toBe("calm");
  });

  it("should return 0 sessionCompletionRate when there are no sessions", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([]);
    (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.roomParticipant.count as jest.Mock).mockResolvedValue(0);
    (mockPrisma.moodSession.count as jest.Mock).mockResolvedValue(0);

    const res = await request(app).get("/api/analytics/user/user-1");

    expect(res.body.sessionCompletionRate).toBe(0);
  });

  it("should return defaults when profile does not exist", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([]);
    (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.roomParticipant.count as jest.Mock).mockResolvedValue(0);
    (mockPrisma.moodSession.count as jest.Mock).mockResolvedValue(0);

    const res = await request(app).get("/api/analytics/user/user-1");

    expect(res.body.xp).toBe(0);
    expect(res.body.level).toBe(1);
    expect(res.body.currentStreak).toBe(0);
  });

  it("should format moodTrend dates as YYYY-MM-DD", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([
      { mood: "happy", energyLevel: 4, createdAt: new Date("2026-03-06T14:30:00Z") },
    ]);
    (mockPrisma.profile.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.roomParticipant.count as jest.Mock).mockResolvedValue(0);
    (mockPrisma.moodSession.count as jest.Mock).mockResolvedValue(0);

    const res = await request(app).get("/api/analytics/user/user-1");

    expect(res.body.moodTrend[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

// ─── GET /api/analytics/global ───────────────────────────────────────────────

describe("GET /api/analytics/global", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with global stats", async () => {
    (mockPrisma.user.count as jest.Mock).mockResolvedValue(500);
    (mockPrisma.room.count as jest.Mock).mockResolvedValue(12);
    (mockPrisma.moodHistory.groupBy as jest.Mock).mockResolvedValue([
      { mood: "happy", _count: { mood: 42 } },
      { mood: "calm", _count: { mood: 30 } },
    ]);

    const res = await request(app).get("/api/analytics/global");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("totalUsers", 500);
    expect(res.body).toHaveProperty("activeRooms", 12);
    expect(res.body).toHaveProperty("topMoodsToday");
    expect(Array.isArray(res.body.topMoodsToday)).toBe(true);
  });

  it("should return 500 on database error", async () => {
    (mockPrisma.user.count as jest.Mock).mockRejectedValue(new Error("DB error"));

    const res = await request(app).get("/api/analytics/global");

    expect(res.status).toBe(500);
  });
});

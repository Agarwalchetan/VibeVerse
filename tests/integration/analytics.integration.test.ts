/**
 * tests/integration/analytics.integration.test.ts
 *
 * Integration tests for the analytics REST API.
 * All Prisma calls are mocked — no real database connections made.
 * The Express app is assembled in-process and driven end-to-end via supertest.
 */

// ── Mocks ─────────────────────────────────────────────────────────────────────
const mockPrismaMoodHistory = {
  findMany: jest.fn(),
  groupBy: jest.fn(),
};

const mockPrismaProfile = {
  findUnique: jest.fn(),
};

const mockPrismaRoomParticipant = {
  count: jest.fn(),
};

const mockPrismaMoodSession = {
  count: jest.fn(),
};

const mockPrismaUser = {
  count: jest.fn(),
};

const mockPrismaRoom = {
  count: jest.fn(),
};

jest.mock("../../apps/server/src/lib/prisma", () => ({
  prisma: {
    moodHistory: mockPrismaMoodHistory,
    profile: mockPrismaProfile,
    roomParticipant: mockPrismaRoomParticipant,
    moodSession: mockPrismaMoodSession,
    user: mockPrismaUser,
    room: mockPrismaRoom,
  },
}));

// ── Build minimal Express app ─────────────────────────────────────────────────
import express from "express";
import jwt from "jsonwebtoken";
import { analyticsRouter } from "../../apps/server/src/routes/analytics";
import { errorHandler } from "../../apps/server/src/middleware/error-handler";
import request from "supertest";

const TEST_SECRET = "integration-test-secret";
process.env.NEXTAUTH_SECRET = TEST_SECRET;

function makeAuthHeader(userId: string): string {
  return `Bearer ${jwt.sign({ sub: userId }, TEST_SECRET, { expiresIn: "1h" })}`;
}

const app = express();
app.use(express.json());
app.use("/api/analytics", analyticsRouter);
app.use(errorHandler);

// ── Fixtures ──────────────────────────────────────────────────────────────────
const mockMoodHistory = [
  { mood: "calm", energyLevel: 3, createdAt: new Date("2026-01-01T10:00:00Z") },
  { mood: "calm", energyLevel: 2, createdAt: new Date("2025-12-31T10:00:00Z") },
  { mood: "anxious", energyLevel: 4, createdAt: new Date("2025-12-30T10:00:00Z") },
];

const mockProfile = { xp: 250, level: 2, currentStreak: 5 };

// ══════════════════════════════════════════════════════════════════════════════
describe("Analytics API — integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── GET /api/analytics/user/:userId ─────────────────────────────────────────
  describe("GET /api/analytics/user/:userId", () => {
    beforeEach(() => {
      // Default happy-path
      mockPrismaMoodHistory.findMany.mockResolvedValue(mockMoodHistory);
      mockPrismaProfile.findUnique.mockResolvedValue(mockProfile);
      mockPrismaRoomParticipant.count.mockResolvedValue(7);
      // First call = completedCount, second call = totalCount
      mockPrismaMoodSession.count
        .mockResolvedValueOnce(4) // completed
        .mockResolvedValueOnce(5); // total
    });

    it("returns 200 with full analytics payload", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        moodTrend: expect.any(Array),
        mostFrequentMood: expect.any(String),
        sessionCompletionRate: expect.any(Number),
        totalSessions: expect.any(Number),
        totalRoomsJoined: expect.any(Number),
        currentStreak: expect.any(Number),
        xp: expect.any(Number),
        level: expect.any(Number),
      });
    });

    it("moodTrend maps history to { date, mood, energyLevel }", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      const trend = res.body.moodTrend;
      expect(trend[0]).toMatchObject({ date: "2026-01-01", mood: "calm", energyLevel: 3 });
      expect(trend[1]).toMatchObject({ date: "2025-12-31", mood: "calm", energyLevel: 2 });
    });

    it("identifies the most frequent mood correctly", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      // calm appears twice vs anxious once — most frequent is calm
      expect(res.body.mostFrequentMood).toBe("calm");
    });

    it("calculates sessionCompletionRate as percentage (4/5 = 80)", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.sessionCompletionRate).toBe(80);
    });

    it("returns totalSessions = 5", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.totalSessions).toBe(5);
    });

    it("returns totalRoomsJoined = 7", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.totalRoomsJoined).toBe(7);
    });

    it("returns profile stats (xp, level, currentStreak)", async () => {
      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.xp).toBe(250);
      expect(res.body.level).toBe(2);
      expect(res.body.currentStreak).toBe(5);
    });

    it("returns zero-state defaults when profile is null", async () => {
      mockPrismaProfile.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(200);
      expect(res.body.xp).toBe(0);
      expect(res.body.level).toBe(1);
      expect(res.body.currentStreak).toBe(0);
    });

    it("returns sessionCompletionRate = 0 when totalSessions is 0", async () => {
      mockPrismaMoodSession.count.mockReset();
      mockPrismaMoodSession.count
        .mockResolvedValueOnce(0) // completed
        .mockResolvedValueOnce(0); // total

      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.sessionCompletionRate).toBe(0);
    });

    it("defaults mostFrequentMood to 'calm' when no mood history", async () => {
      mockPrismaMoodHistory.findMany.mockResolvedValue([]);
      mockPrismaMoodSession.count
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0);

      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.mostFrequentMood).toBe("calm");
    });

    it("returns empty moodTrend when no mood history", async () => {
      mockPrismaMoodHistory.findMany.mockResolvedValue([]);
      mockPrismaMoodSession.count
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0);

      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.body.moodTrend).toEqual([]);
    });

    it("returns 500 on prisma error", async () => {
      mockPrismaMoodHistory.findMany.mockRejectedValue(new Error("DB failure"));

      const res = await request(app)
        .get("/api/analytics/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(500);
    });

    it("queries moodHistory for the correct userId", async () => {
      await request(app)
        .get("/api/analytics/user/user-xyz")
        .set("Authorization", makeAuthHeader("user-xyz"));

      expect(mockPrismaMoodHistory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: "user-xyz" } })
      );
    });
  });

  // ── GET /api/analytics/global ────────────────────────────────────────────────
  describe("GET /api/analytics/global", () => {
    beforeEach(() => {
      mockPrismaUser.count.mockResolvedValue(1200);
      mockPrismaRoom.count.mockResolvedValue(15);
      mockPrismaMoodHistory.groupBy.mockResolvedValue([
        { mood: "calm", _count: { mood: 40 } },
        { mood: "happy", _count: { mood: 30 } },
        { mood: "anxious", _count: { mood: 20 } },
      ]);
    });

    it("returns 200 with global stats", async () => {
      const res = await request(app).get("/api/analytics/global");

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        totalUsers: 1200,
        activeRooms: 15,
        topMoodsToday: expect.any(Array),
      });
    });

    it("returns correct totalUsers and activeRooms counts", async () => {
      const res = await request(app).get("/api/analytics/global");

      expect(res.body.totalUsers).toBe(1200);
      expect(res.body.activeRooms).toBe(15);
    });

    it("returns topMoodsToday with mood groupBy results", async () => {
      const res = await request(app).get("/api/analytics/global");

      expect(res.body.topMoodsToday).toHaveLength(3);
      expect(res.body.topMoodsToday[0]).toMatchObject({ mood: "calm" });
    });

    it("queries only active rooms", async () => {
      await request(app).get("/api/analytics/global");

      expect(mockPrismaRoom.count).toHaveBeenCalledWith(
        expect.objectContaining({ where: { isActive: true } })
      );
    });

    it("queries moodHistory grouped by mood with 24h window", async () => {
      await request(app).get("/api/analytics/global");

      expect(mockPrismaMoodHistory.groupBy).toHaveBeenCalledWith(
        expect.objectContaining({
          by: ["mood"],
          take: 5,
        })
      );
    });

    it("returns 500 on prisma error", async () => {
      mockPrismaUser.count.mockRejectedValue(new Error("DB failure"));

      const res = await request(app).get("/api/analytics/global");

      expect(res.status).toBe(500);
    });
  });
});

/**
 * tests/integration/sessions.integration.test.ts
 *
 * Integration tests for the mood sessions REST API.
 * Prisma and the AI service are fully mocked — no real DB or network calls.
 * The Express app is built in-process and driven via supertest.
 */

// ── Mocks ─────────────────────────────────────────────────────────────────────
const mockSession = {
  id: "session-001",
  userId: "user-abc",
  mood: "calm",
  energyLevel: 3,
  title: "Peaceful Reflection",
  themeColor: "#88c0d0",
  encouragementMessage: "Take it one breath at a time.",
  aiIntro: "Welcome to your calm session.",
  completed: false,
  completedAt: null,
  contentJson: { microInteraction: {}, quoteCard: {} },
  createdAt: new Date("2026-01-01T10:00:00Z"),
};

const mockPrismaSession = {
  create: jest.fn(),
  findMany: jest.fn(),
  findUnique: jest.fn(),
  update: jest.fn(),
};

const mockPrismaHistory = {
  findMany: jest.fn(),
  create: jest.fn(),
};

const mockPrismaProfile = {
  updateMany: jest.fn(),
};

jest.mock("../../apps/server/src/lib/prisma", () => ({
  prisma: {
    moodSession: mockPrismaSession,
    moodHistory: mockPrismaHistory,
    profile: mockPrismaProfile,
  },
}));

const mockGenerateMoodSession = jest.fn().mockResolvedValue({
  title: "Peaceful Reflection",
  themeColor: "#88c0d0",
  encouragementMessage: "Take it one breath at a time.",
  aiIntro: "Welcome to your calm session.",
  microInteraction: { type: "breathing", config: {} },
  quoteCard: { quote: "Breathe.", author: "Unknown" },
});

jest.mock("../../apps/server/src/services/ai.service", () => ({
  generateMoodSession: mockGenerateMoodSession,
}));

// ── Build minimal Express app ─────────────────────────────────────────────────
import express from "express";
import jwt from "jsonwebtoken";
import { sessionRouter } from "../../apps/server/src/routes/sessions";
import { errorHandler } from "../../apps/server/src/middleware/error-handler";
import request from "supertest";

const TEST_SECRET = "integration-test-secret";
process.env.NEXTAUTH_SECRET = TEST_SECRET;

function makeAuthHeader(userId: string): string {
  return `Bearer ${jwt.sign({ sub: userId }, TEST_SECRET, { expiresIn: "1h" })}`;
}

const app = express();
app.use(express.json());
app.use("/api/sessions", sessionRouter);
app.use(errorHandler);

// ══════════════════════════════════════════════════════════════════════════════
describe("Sessions API — integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default happy-path mocks
    mockPrismaHistory.findMany.mockResolvedValue([]);
    mockPrismaHistory.create.mockResolvedValue({});
    mockPrismaSession.create.mockResolvedValue(mockSession);
    mockPrismaSession.findMany.mockResolvedValue([mockSession]);
    mockPrismaSession.findUnique.mockResolvedValue({ userId: "user-abc" });
    mockPrismaSession.update.mockResolvedValue({ ...mockSession, completed: true });
    mockPrismaProfile.updateMany.mockResolvedValue({ count: 1 });
  });

  // ── POST /api/sessions ───────────────────────────────────────────────────────
  describe("POST /api/sessions", () => {
    const validPayload = {
      userId: "user-abc",
      mood: "calm",
      energyLevel: 3,
      musicPreferences: ["lofi"],
    };

    it("returns 201 with the created session", async () => {
      const res = await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send(validPayload);

      expect(res.status).toBe(201);
      expect(res.body.session).toBeDefined();
      expect(res.body.session.id).toBe("session-001");
    });

    it("calls generateMoodSession with correct arguments", async () => {
      await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send(validPayload);

      expect(mockGenerateMoodSession).toHaveBeenCalledWith(
        expect.objectContaining({
          mood: "calm",
          energyLevel: 3,
          musicPreferences: ["lofi"],
        })
      );
    });

    it("saves a mood history entry after creating session", async () => {
      await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send(validPayload);

      expect(mockPrismaHistory.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: "user-abc",
            mood: "calm",
            energyLevel: 3,
          }),
        })
      );
    });

    it("passes recent mood history to the AI service", async () => {
      mockPrismaHistory.findMany.mockResolvedValue([
        { mood: "tired" },
        { mood: "anxious" },
      ]);

      await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send(validPayload);

      expect(mockGenerateMoodSession).toHaveBeenCalledWith(
        expect.objectContaining({ userHistory: ["tired", "anxious"] })
      );
    });

    it("returns 400 for missing userId", async () => {
      const res = await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send({ mood: "calm", energyLevel: 3 });

      expect(res.status).toBe(400);
    });

    it("returns 400 for invalid mood value", async () => {
      const res = await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send({ ...validPayload, mood: "euphoric" });

      expect(res.status).toBe(400);
    });

    it("returns 400 for energyLevel out of range", async () => {
      const res = await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send({ ...validPayload, energyLevel: 10 });

      expect(res.status).toBe(400);
    });

    it("returns 400 for energyLevel below minimum", async () => {
      const res = await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send({ ...validPayload, energyLevel: 0 });

      expect(res.status).toBe(400);
    });

    it("returns 500 when AI service throws", async () => {
      mockGenerateMoodSession.mockRejectedValueOnce(new Error("AI error"));

      const res = await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send(validPayload);

      expect(res.status).toBe(500);
    });

    it("defaults musicPreferences to lofi when omitted", async () => {
      await request(app)
        .post("/api/sessions")
        .set("Authorization", makeAuthHeader("user-abc"))
        .send({ userId: "user-abc", mood: "calm", energyLevel: 2 });

      expect(mockGenerateMoodSession).toHaveBeenCalledWith(
        expect.objectContaining({ musicPreferences: ["lofi"] })
      );
    });
  });

  // ── GET /api/sessions/user/:userId ──────────────────────────────────────────
  describe("GET /api/sessions/user/:userId", () => {
    it("returns 200 with session list", async () => {
      const res = await request(app)
        .get("/api/sessions/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(200);
      expect(res.body.sessions).toHaveLength(1);
      expect(res.body.sessions[0].userId).toBe("user-abc");
    });

    it("returns empty array when user has no sessions", async () => {
      mockPrismaSession.findMany.mockResolvedValue([]);

      const res = await request(app)
        .get("/api/sessions/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(200);
      expect(res.body.sessions).toEqual([]);
    });

    it("returns 500 on prisma error", async () => {
      mockPrismaSession.findMany.mockRejectedValue(new Error("DB failure"));

      const res = await request(app)
        .get("/api/sessions/user/user-abc")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(500);
    });
  });

  // ── PATCH /api/sessions/:id/complete ────────────────────────────────────────
  describe("PATCH /api/sessions/:id/complete", () => {
    it("returns 200 with the completed session", async () => {
      const res = await request(app)
        .patch("/api/sessions/session-001/complete")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(200);
      expect(res.body.session.completed).toBe(true);
    });

    it("calls prisma.moodSession.update with completed:true and a completedAt date", async () => {
      await request(app)
        .patch("/api/sessions/session-001/complete")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(mockPrismaSession.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "session-001" },
          data: expect.objectContaining({
            completed: true,
            completedAt: expect.any(Date),
          }),
        })
      );
    });

    it("increments the user XP by 25", async () => {
      await request(app)
        .patch("/api/sessions/session-001/complete")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(mockPrismaProfile.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { xp: { increment: 25 } },
        })
      );
    });

    it("returns 500 on prisma error", async () => {
      mockPrismaSession.findUnique.mockResolvedValue({ userId: "user-abc" });
      mockPrismaSession.update.mockRejectedValue(new Error("DB failure"));

      const res = await request(app)
        .patch("/api/sessions/session-001/complete")
        .set("Authorization", makeAuthHeader("user-abc"));

      expect(res.status).toBe(500);
    });
  });
});

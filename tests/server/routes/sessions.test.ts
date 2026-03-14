import request from "supertest";
import express from "express";
import { sessionRouter } from "../../../apps/server/src/routes/sessions";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/lib/prisma", () => ({
  prisma: {
    moodHistory: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    moodSession: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    profile: {
      updateMany: jest.fn(),
    },
  },
}));

jest.mock("../../../apps/server/src/services/ai.service", () => ({
  generateMoodSession: jest.fn().mockResolvedValue({
    title: "Evening Serenity",
    themeColor: "#8B5CF6",
    encouragementMessage: "You're doing great.",
    aiIntro: "Let's take a moment to breathe.",
    microInteraction: {
      type: "breathing",
      title: "4-7-8 Breathing",
      instruction: "Inhale for 4, hold for 7, exhale for 8",
      durationSeconds: 120,
    },
    quoteCard: {
      quote: "Every storm runs out of rain.",
      author: "Maya Angelou",
      theme: "resilience",
    },
  }),
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { prisma } from "../../../apps/server/src/lib/prisma";
import jwt from "jsonwebtoken";

const app = express();
app.use(express.json());
app.use("/api/sessions", sessionRouter);
app.use(errorHandler);

const token = jwt.sign({ userId: "user-1" }, process.env.NEXTAUTH_SECRET || "test-secret");

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

const makeSession = (overrides = {}) => ({
  id: "session-1",
  userId: "user-1",
  mood: "calm",
  energyLevel: 3,
  title: "Evening Serenity",
  themeColor: "#8B5CF6",
  encouragementMessage: "You're doing great.",
  aiIntro: "Let's take a moment to breathe.",
  contentJson: {},
  completed: false,
  completedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

// ─── POST /api/sessions ───────────────────────────────────────────────────────

describe("POST /api/sessions", () => {
  beforeEach(() => jest.clearAllMocks());

  const validBody = {
    userId: "user-1",
    mood: "calm",
    energyLevel: 3,
    musicPreferences: ["lofi"],
  };

  it("should return 201 with the created session", async () => {
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([]);
    (mockPrisma.moodSession.create as jest.Mock).mockResolvedValue(makeSession());
    (mockPrisma.moodHistory.create as jest.Mock).mockResolvedValue({});

    const res = await request(app).post("/api/sessions").send(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("session");
    expect(res.body.session.mood).toBe("calm");
  });

  it("should call generateMoodSession with correct mood and energy", async () => {
    const { generateMoodSession } = require("../../../apps/server/src/services/ai.service");
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([]);
    (mockPrisma.moodSession.create as jest.Mock).mockResolvedValue(makeSession());
    (mockPrisma.moodHistory.create as jest.Mock).mockResolvedValue({});

    await request(app).post("/api/sessions").send(validBody);

    expect(generateMoodSession).toHaveBeenCalledWith(
      expect.objectContaining({ mood: "calm", energyLevel: 3 })
    );
  });

  it("should pass recent mood history to generateMoodSession", async () => {
    const { generateMoodSession } = require("../../../apps/server/src/services/ai.service");
    (mockPrisma.moodHistory.findMany as jest.Mock).mockResolvedValue([
      { mood: "happy" },
      { mood: "anxious" },
    ]);
    (mockPrisma.moodSession.create as jest.Mock).mockResolvedValue(makeSession());
    (mockPrisma.moodHistory.create as jest.Mock).mockResolvedValue({});

    await request(app).post("/api/sessions").send(validBody);

    expect(generateMoodSession).toHaveBeenCalledWith(
      expect.objectContaining({ userHistory: ["happy", "anxious"] })
    );
  });

  it("should return 400 when mood is invalid", async () => {
    const res = await request(app)
      .post("/api/sessions")
      .send({ ...validBody, mood: "not_a_mood" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when energyLevel is out of range", async () => {
    const res = await request(app)
      .post("/api/sessions")
      .send({ ...validBody, energyLevel: 10 });

    expect(res.status).toBe(400);
  });

  it("should return 400 when userId is missing", async () => {
    const { userId: _u, ...bodyWithoutUserId } = validBody;
    const res = await request(app).post("/api/sessions").send(bodyWithoutUserId);

    expect(res.status).toBe(400);
  });
});

// ─── GET /api/sessions/user/:userId ──────────────────────────────────────────

describe("GET /api/sessions/user/:userId", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with user sessions", async () => {
    (mockPrisma.moodSession.findMany as jest.Mock).mockResolvedValue([
      makeSession(),
      makeSession({ id: "session-2" }),
    ]);

    const res = await request(app).get("/api/sessions/user/user-1");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("sessions");
    expect(res.body.sessions).toHaveLength(2);
  });

  it("should return empty array when user has no sessions", async () => {
    (mockPrisma.moodSession.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app).get("/api/sessions/user/user-no-sessions");

    expect(res.status).toBe(200);
    expect(res.body.sessions).toEqual([]);
  });
});

// ─── PATCH /api/sessions/:id/complete ────────────────────────────────────────

describe("PATCH /api/sessions/:id/complete", () => {
  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = "test-secret";
    jest.clearAllMocks();
  });

  it("should return 401 if unauthenticated", async () => {
    const res = await request(app).patch("/api/sessions/session-1/complete");
    expect(res.status).toBe(401);
  });

  it("should return 404 if session not found", async () => {
    (mockPrisma.moodSession.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .patch("/api/sessions/session-1/complete")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it("should return 403 if user does not own session", async () => {
    (mockPrisma.moodSession.findUnique as jest.Mock).mockResolvedValue({
      userId: "different-user",
    });

    const res = await request(app)
      .patch("/api/sessions/session-1/complete")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it("should return 200 with updated session", async () => {
    (mockPrisma.moodSession.findUnique as jest.Mock).mockResolvedValue({
      userId: "user-1",
    });
    (mockPrisma.moodSession.update as jest.Mock).mockResolvedValue(
      makeSession({ completed: true, completedAt: new Date().toISOString() })
    );
    (mockPrisma.profile.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

    const res = await request(app)
      .patch("/api/sessions/session-1/complete")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("session");
    expect(res.body.session.completed).toBe(true);
  });

  it("should grant XP to the user's profile", async () => {
    (mockPrisma.moodSession.findUnique as jest.Mock).mockResolvedValue({
      userId: "user-1",
    });
    (mockPrisma.moodSession.update as jest.Mock).mockResolvedValue(
      makeSession({ userId: "user-1", completed: true })
    );
    (mockPrisma.profile.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

    await request(app)
      .patch("/api/sessions/session-1/complete")
      .set("Authorization", `Bearer ${token}`);

    expect(mockPrisma.profile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1" },
        data: { xp: { increment: 25 } },
      })
    );
  });
});

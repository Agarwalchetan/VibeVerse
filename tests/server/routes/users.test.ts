import request from "supertest";
import express from "express";
import jwt from "jsonwebtoken";
import { userRouter } from "../../../apps/server/src/routes/users";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    profile: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    moodHistory: {
      create: jest.fn(),
    },
  },
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { prisma } from "../../../apps/server/src/lib/prisma";

const SECRET = "test-secret";
process.env.NEXTAUTH_SECRET = SECRET;

const app = express();
app.use(express.json());
app.use("/api/users", userRouter);
app.use(errorHandler);

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

function makeToken(userId: string): string {
  return jwt.sign({ sub: userId }, SECRET, { expiresIn: "1h" });
}

const makeUser = (overrides = {}) => ({
  id: "user-1",
  email: "test@example.com",
  profile: {
    id: "profile-1",
    userId: "user-1",
    username: "testuser",
    bio: "Hello",
    xp: 100,
    level: 2,
    currentStreak: 5,
    personalityType: "ambivert",
    musicPreferences: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  achievements: [],
  ...overrides,
});

// ─── GET /api/users/me ────────────────────────────────────────────────────────

describe("GET /api/users/me", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with user data when authenticated", async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(makeUser());

    const res = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${makeToken("user-1")}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("user");
    expect(res.body.user.id).toBe("user-1");
  });

  it("should return 401 without auth token", async () => {
    const res = await request(app).get("/api/users/me");

    expect(res.status).toBe(401);
  });

  it("should return 404 when user not found", async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${makeToken("user-999")}`);

    expect(res.status).toBe(404);
  });
});

// ─── PATCH /api/users/me ──────────────────────────────────────────────────────

describe("PATCH /api/users/me", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with updated profile", async () => {
    (mockPrisma.profile.findFirst as jest.Mock).mockResolvedValue(null); // no username conflict
    (mockPrisma.profile.update as jest.Mock).mockResolvedValue({
      userId: "user-1",
      username: "newname",
      bio: "Updated bio",
    });

    const res = await request(app)
      .patch("/api/users/me")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send({ username: "newname", bio: "Updated bio" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("profile");
  });

  it("should return 401 without auth token", async () => {
    const res = await request(app)
      .patch("/api/users/me")
      .send({ username: "newname" });

    expect(res.status).toBe(401);
  });

  it("should return 409 when username is already taken", async () => {
    (mockPrisma.profile.findFirst as jest.Mock).mockResolvedValue({ userId: "other-user" });

    const res = await request(app)
      .patch("/api/users/me")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send({ username: "takenname" });

    expect(res.status).toBe(409);
  });

  it("should return 400 when username has invalid characters", async () => {
    const res = await request(app)
      .patch("/api/users/me")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send({ username: "Invalid Name!" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when bio exceeds 160 chars", async () => {
    const res = await request(app)
      .patch("/api/users/me")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send({ bio: "a".repeat(161) });

    expect(res.status).toBe(400);
  });
});

// ─── POST /api/users/onboarding ───────────────────────────────────────────────

describe("POST /api/users/onboarding", () => {
  beforeEach(() => jest.clearAllMocks());

  const validBody = {
    initialMood: "calm",
    energyLevel: 3,
    personalityType: "ambivert",
    musicGenres: ["lofi"],
    copingStrategies: ["breathing"],
  };

  it("should return 200 with success:true", async () => {
    (mockPrisma.profile.update as jest.Mock).mockResolvedValue({});
    (mockPrisma.moodHistory.create as jest.Mock).mockResolvedValue({});

    const res = await request(app)
      .post("/api/users/onboarding")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send(validBody);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true });
  });

  it("should return 401 without auth", async () => {
    const res = await request(app)
      .post("/api/users/onboarding")
      .send(validBody);

    expect(res.status).toBe(401);
  });

  it("should return 400 when initialMood is invalid", async () => {
    const res = await request(app)
      .post("/api/users/onboarding")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send({ ...validBody, initialMood: "not_a_mood" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when energyLevel is out of range", async () => {
    const res = await request(app)
      .post("/api/users/onboarding")
      .set("Authorization", `Bearer ${makeToken("user-1")}`)
      .send({ ...validBody, energyLevel: 0 });

    expect(res.status).toBe(400);
  });
});

// ─── GET /api/users/:id ───────────────────────────────────────────────────────

describe("GET /api/users/:id (public profile)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with public profile when it exists", async () => {
    (mockPrisma.profile.findFirst as jest.Mock).mockResolvedValue({
      username: "testuser",
      bio: "Hello",
      xp: 100,
      level: 2,
      currentStreak: 5,
      personalityType: "ambivert",
      createdAt: new Date().toISOString(),
    });

    const res = await request(app).get("/api/users/user-1");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("profile");
    expect(res.body.profile.username).toBe("testuser");
  });

  it("should return 404 when profile does not exist", async () => {
    (mockPrisma.profile.findFirst as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get("/api/users/nonexistent");

    expect(res.status).toBe(404);
  });

  it("should work without an auth token (public endpoint)", async () => {
    (mockPrisma.profile.findFirst as jest.Mock).mockResolvedValue({
      username: "publicuser",
      bio: null,
      xp: 50,
      level: 1,
      currentStreak: 0,
      personalityType: "introvert",
      createdAt: new Date().toISOString(),
    });

    const res = await request(app).get("/api/users/user-1");

    expect(res.status).toBe(200);
  });
});

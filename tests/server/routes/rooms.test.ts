import request from "supertest";
import express from "express";
import { roomRouter } from "../../../apps/server/src/routes/rooms";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/lib/prisma", () => ({
  prisma: {
    room: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    roomParticipant: {
      upsert: jest.fn(),
      updateMany: jest.fn(),
    },
  },
}));

jest.mock("../../../apps/server/src/services/ai.service", () => ({
  generateRoomTopic: jest.fn().mockResolvedValue({
    conversationStarter: "What song describes your mood?",
    followUpPrompts: ["Why?", "How long?", "What next?"],
    ambientSuggestion: "lofi beats",
  }),
}));

jest.mock("../../../apps/server/src/lib/livekit", () => ({
  createLiveKitToken: jest.fn().mockResolvedValue("mock-livekit-token"),
  generateRoomName: jest.fn().mockReturnValue("vv-abc123"),
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { prisma } from "../../../apps/server/src/lib/prisma";

const app = express();
app.use(express.json());
app.use("/api/rooms", roomRouter);
app.use(errorHandler);

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const makeRoom = (overrides = {}) => ({
  id: "room-1",
  name: "Chill Zone",
  type: "lofi_chill",
  moodTag: "calm",
  energyLevel: "low",
  aiTopic: "Tell me about your day",
  aiFollowUps: [],
  participantCount: 2,
  maxParticipants: 50,
  isActive: true,
  isPrivate: false,
  creatorId: null,
  livekitRoomName: "vv-room-1",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  _count: { participants: 2 },
  ...overrides,
});

// ─── GET /api/rooms ───────────────────────────────────────────────────────────

describe("GET /api/rooms", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with a list of rooms", async () => {
    (mockPrisma.room.findMany as jest.Mock).mockResolvedValue([makeRoom()]);

    const res = await request(app).get("/api/rooms");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("rooms");
    expect(Array.isArray(res.body.rooms)).toBe(true);
  });

  it("should filter by mood when ?mood= is provided", async () => {
    (mockPrisma.room.findMany as jest.Mock).mockResolvedValue([]);

    await request(app).get("/api/rooms?mood=calm");

    expect(mockPrisma.room.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ moodTag: "calm" }),
      })
    );
  });

  it("should return rooms without mood filter when no query param", async () => {
    (mockPrisma.room.findMany as jest.Mock).mockResolvedValue([makeRoom()]);

    const res = await request(app).get("/api/rooms");

    expect(res.status).toBe(200);
    expect(mockPrisma.room.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true } })
    );
  });

  it("should return 500 on database error", async () => {
    (mockPrisma.room.findMany as jest.Mock).mockRejectedValue(new Error("DB error"));

    const res = await request(app).get("/api/rooms");

    expect(res.status).toBe(500);
  });
});

// ─── GET /api/rooms/:id ───────────────────────────────────────────────────────

describe("GET /api/rooms/:id", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with room data when room exists", async () => {
    (mockPrisma.room.findUnique as jest.Mock).mockResolvedValue(makeRoom());

    const res = await request(app).get("/api/rooms/room-1");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("room");
    expect(res.body.room.id).toBe("room-1");
  });

  it("should return 404 when room does not exist", async () => {
    (mockPrisma.room.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get("/api/rooms/nonexistent");

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
  });
});

// ─── POST /api/rooms ──────────────────────────────────────────────────────────

describe("POST /api/rooms", () => {
  beforeEach(() => jest.clearAllMocks());

  const validBody = {
    name: "Evening Chill",
    type: "lofi_chill",
    moodTag: "calm",
  };

  it("should return 201 and the created room", async () => {
    (mockPrisma.room.create as jest.Mock).mockResolvedValue(makeRoom({ name: "Evening Chill" }));

    const res = await request(app).post("/api/rooms").send(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("room");
  });

  it("should return 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/rooms").send({ name: "No type" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when name is too short", async () => {
    const res = await request(app)
      .post("/api/rooms")
      .send({ ...validBody, name: "ab" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when type is invalid", async () => {
    const res = await request(app)
      .post("/api/rooms")
      .send({ ...validBody, type: "invalid_type" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when moodTag is invalid", async () => {
    const res = await request(app)
      .post("/api/rooms")
      .send({ ...validBody, moodTag: "not_a_mood" });

    expect(res.status).toBe(400);
  });

  it("should call generateRoomTopic with correct params", async () => {
    const { generateRoomTopic } = require("../../../apps/server/src/services/ai.service");
    (mockPrisma.room.create as jest.Mock).mockResolvedValue(makeRoom());

    await request(app).post("/api/rooms").send(validBody);

    expect(generateRoomTopic).toHaveBeenCalledWith(
      expect.objectContaining({
        roomMood: "calm",
        roomType: "lofi_chill",
        participantCount: 0,
      })
    );
  });
});

// ─── POST /api/rooms/:id/join ─────────────────────────────────────────────────

describe("POST /api/rooms/:id/join", () => {
  beforeEach(() => jest.clearAllMocks());

  const joinBody = {
    userId: "user-1",
    displayName: "Alice",
    canSpeak: false,
  };

  it("should return 200 with livekitToken when room exists and is not full", async () => {
    (mockPrisma.room.findUnique as jest.Mock).mockResolvedValue(
      makeRoom({ _count: { participants: 5 } })
    );
    (mockPrisma.roomParticipant.upsert as jest.Mock).mockResolvedValue({});

    const res = await request(app).post("/api/rooms/room-1/join").send(joinBody);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("livekitToken", "mock-livekit-token");
    expect(res.body).toHaveProperty("room");
  });

  it("should return 404 when room does not exist", async () => {
    (mockPrisma.room.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).post("/api/rooms/unknown/join").send(joinBody);

    expect(res.status).toBe(404);
  });

  it("should return 410 when room is inactive", async () => {
    (mockPrisma.room.findUnique as jest.Mock).mockResolvedValue(
      makeRoom({ isActive: false })
    );

    const res = await request(app).post("/api/rooms/room-1/join").send(joinBody);

    expect(res.status).toBe(410);
  });

  it("should return 429 when room is full", async () => {
    (mockPrisma.room.findUnique as jest.Mock).mockResolvedValue(
      makeRoom({ maxParticipants: 5, _count: { participants: 5 } })
    );

    const res = await request(app).post("/api/rooms/room-1/join").send(joinBody);

    expect(res.status).toBe(429);
  });

  it("should return 400 when displayName is missing", async () => {
    const res = await request(app)
      .post("/api/rooms/room-1/join")
      .send({ userId: "user-1" });

    expect(res.status).toBe(400);
  });
});

// ─── DELETE /api/rooms/:id/leave ──────────────────────────────────────────────

describe("DELETE /api/rooms/:id/leave", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should return 200 with success:true", async () => {
    (mockPrisma.roomParticipant.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

    const res = await request(app)
      .delete("/api/rooms/room-1/leave")
      .send({ userId: "user-1" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true });
  });
});

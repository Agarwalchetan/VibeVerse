/**
 * tests/integration/rooms.integration.test.ts
 *
 * Integration tests for the rooms REST API.
 * All DB (Prisma), AI service, and LiveKit calls are mocked — no real network
 * or database connections are made.  The Express app is assembled in-process
 * so we can drive it end-to-end via supertest.
 */

// ── Mocks ─────────────────────────────────────────────────────────────────────
const mockRoom = {
  id: "room-001",
  name: "Chill Zone",
  type: "lofi_chill",
  moodTag: "calm",
  energyLevel: "low",
  aiTopic: "What helps you unwind?",
  aiFollowUps: ["Tell us more", "Why is that?"],
  maxParticipants: 50,
  isActive: true,
  isPrivate: false,
  livekitRoomName: "lk_chill_zone",
  creatorId: null,
  createdAt: new Date("2026-01-01T10:00:00Z"),
  _count: { participants: 3 },
};

const mockPrismaRoom = {
  findMany: jest.fn(),
  findUnique: jest.fn(),
  create: jest.fn(),
};

const mockPrismaParticipant = {
  upsert: jest.fn(),
  updateMany: jest.fn(),
};

jest.mock("../../apps/server/src/lib/prisma", () => ({
  prisma: {
    room: mockPrismaRoom,
    roomParticipant: mockPrismaParticipant,
  },
}));

jest.mock("../../apps/server/src/services/ai.service", () => ({
  generateRoomTopic: jest.fn().mockResolvedValue({
    conversationStarter: "What's on your mind?",
    followUpPrompts: ["Tell us more"],
  }),
}));

jest.mock("../../apps/server/src/lib/livekit", () => ({
  createLiveKitToken: jest.fn().mockResolvedValue("livekit-token-xyz"),
  generateRoomName: jest.fn().mockReturnValue("lk_generated_room"),
}));

// ── Build a minimal Express app mirroring server/src/index.ts ─────────────────
import express from "express";
import { roomRouter } from "../../apps/server/src/routes/rooms";
import { errorHandler } from "../../apps/server/src/middleware/error-handler";
import request from "supertest";

const app = express();
app.use(express.json());
app.use("/api/rooms", roomRouter);
app.use(errorHandler);

// ══════════════════════════════════════════════════════════════════════════════
describe("Rooms API — integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── GET /api/rooms ───────────────────────────────────────────────────────────
  describe("GET /api/rooms", () => {
    it("returns 200 with list of active rooms", async () => {
      mockPrismaRoom.findMany.mockResolvedValue([mockRoom]);

      const res = await request(app).get("/api/rooms");

      expect(res.status).toBe(200);
      expect(res.body.rooms).toHaveLength(1);
      expect(res.body.rooms[0].id).toBe("room-001");
    });

    it("passes mood query filter to prisma", async () => {
      mockPrismaRoom.findMany.mockResolvedValue([]);

      await request(app).get("/api/rooms?mood=calm");

      expect(mockPrismaRoom.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ moodTag: "calm" }),
        })
      );
    });

    it("returns empty array when no rooms exist", async () => {
      mockPrismaRoom.findMany.mockResolvedValue([]);

      const res = await request(app).get("/api/rooms");

      expect(res.status).toBe(200);
      expect(res.body.rooms).toEqual([]);
    });

    it("returns 500 on prisma error", async () => {
      mockPrismaRoom.findMany.mockRejectedValue(new Error("DB failure"));

      const res = await request(app).get("/api/rooms");

      expect(res.status).toBe(500);
    });
  });

  // ── GET /api/rooms/:id ───────────────────────────────────────────────────────
  describe("GET /api/rooms/:id", () => {
    it("returns 200 with room details", async () => {
      mockPrismaRoom.findUnique.mockResolvedValue(mockRoom);

      const res = await request(app).get("/api/rooms/room-001");

      expect(res.status).toBe(200);
      expect(res.body.room.id).toBe("room-001");
      expect(res.body.room.name).toBe("Chill Zone");
    });

    it("returns 404 when room does not exist", async () => {
      mockPrismaRoom.findUnique.mockResolvedValue(null);

      const res = await request(app).get("/api/rooms/nonexistent");

      expect(res.status).toBe(404);
      expect(res.body.error).toMatch(/not found/i);
    });

    it("returns 500 on prisma error", async () => {
      mockPrismaRoom.findUnique.mockRejectedValue(new Error("DB failure"));

      const res = await request(app).get("/api/rooms/room-001");

      expect(res.status).toBe(500);
    });
  });

  // ── POST /api/rooms ──────────────────────────────────────────────────────────
  describe("POST /api/rooms", () => {
    const validPayload = {
      name: "Motivation Hub",
      type: "debate",
      moodTag: "motivated",
      energyLevel: "high",
    };

    it("returns 201 with the created room", async () => {
      mockPrismaRoom.create.mockResolvedValue({ ...mockRoom, id: "room-new", name: "Motivation Hub" });

      const res = await request(app).post("/api/rooms").send(validPayload);

      expect(res.status).toBe(201);
      expect(res.body.room).toBeDefined();
      expect(res.body.room.name).toBe("Motivation Hub");
    });

    it("returns 400 for missing required fields", async () => {
      const res = await request(app)
        .post("/api/rooms")
        .send({ name: "X" }); // missing type and moodTag

      expect(res.status).toBe(400);
    });

    it("returns 400 for invalid room type", async () => {
      const res = await request(app)
        .post("/api/rooms")
        .send({ ...validPayload, type: "karaoke" });

      expect(res.status).toBe(400);
    });

    it("returns 400 for invalid moodTag", async () => {
      const res = await request(app)
        .post("/api/rooms")
        .send({ ...validPayload, moodTag: "ecstatic" });

      expect(res.status).toBe(400);
    });

    it("returns 400 when name is too short", async () => {
      const res = await request(app)
        .post("/api/rooms")
        .send({ ...validPayload, name: "AB" });

      expect(res.status).toBe(400);
    });

    it("creates room even if AI topic generation fails", async () => {
      const { generateRoomTopic } = require("../../apps/server/src/services/ai.service");
      generateRoomTopic.mockRejectedValueOnce(new Error("AI timeout"));
      mockPrismaRoom.create.mockResolvedValue({ ...mockRoom, aiTopic: "What's on your mind right now?" });

      const res = await request(app).post("/api/rooms").send(validPayload);

      expect(res.status).toBe(201);
      // Fallback topic used
      expect(res.body.room.aiTopic).toBe("What's on your mind right now?");
    });
  });

  // ── POST /api/rooms/:id/join ─────────────────────────────────────────────────
  describe("POST /api/rooms/:id/join", () => {
    const joinPayload = { userId: "user-abc", displayName: "Alice" };

    it("returns 200 with livekit token on successful join", async () => {
      mockPrismaRoom.findUnique.mockResolvedValue({ ...mockRoom, _count: { participants: 2 } });
      mockPrismaParticipant.upsert.mockResolvedValue({});

      const res = await request(app)
        .post("/api/rooms/room-001/join")
        .send(joinPayload);

      expect(res.status).toBe(200);
      expect(res.body.livekitToken).toBe("livekit-token-xyz");
      expect(res.body.room).toBeDefined();
    });

    it("returns 404 when room does not exist", async () => {
      mockPrismaRoom.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post("/api/rooms/nonexistent/join")
        .send(joinPayload);

      expect(res.status).toBe(404);
    });

    it("returns 410 when room is no longer active", async () => {
      mockPrismaRoom.findUnique.mockResolvedValue({ ...mockRoom, isActive: false });

      const res = await request(app)
        .post("/api/rooms/room-001/join")
        .send(joinPayload);

      expect(res.status).toBe(410);
    });

    it("returns 429 when room is full", async () => {
      mockPrismaRoom.findUnique.mockResolvedValue({
        ...mockRoom,
        maxParticipants: 2,
        _count: { participants: 2 },
      });

      const res = await request(app)
        .post("/api/rooms/room-001/join")
        .send(joinPayload);

      expect(res.status).toBe(429);
    });

    it("returns 400 for missing userId", async () => {
      const res = await request(app)
        .post("/api/rooms/room-001/join")
        .send({ displayName: "Alice" });

      expect(res.status).toBe(400);
    });
  });

  // ── DELETE /api/rooms/:id/leave ──────────────────────────────────────────────
  describe("DELETE /api/rooms/:id/leave", () => {
    it("returns 200 with success:true after leaving", async () => {
      mockPrismaParticipant.updateMany.mockResolvedValue({ count: 1 });

      const res = await request(app)
        .delete("/api/rooms/room-001/leave")
        .send({ userId: "user-abc" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("calls updateMany with correct roomId and userId", async () => {
      mockPrismaParticipant.updateMany.mockResolvedValue({ count: 1 });

      await request(app)
        .delete("/api/rooms/room-001/leave")
        .send({ userId: "user-abc" });

      expect(mockPrismaParticipant.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { roomId: "room-001", userId: "user-abc" },
        })
      );
    });
  });
});

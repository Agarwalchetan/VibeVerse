import request from "supertest";
import express from "express";
import { livekitRouter } from "../../../apps/server/src/routes/livekit";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/middleware/auth", () => ({
  requireAuth: jest.fn((req, res, next) => {
    req.userId = "test-user-id";
    next();
  }),
}));

jest.mock("../../../apps/server/src/lib/livekit", () => ({
  createLiveKitToken: jest.fn(),
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { createLiveKitToken } from "../../../apps/server/src/lib/livekit";

const app = express();
app.use(express.json());
app.use("/api/livekit", livekitRouter);
app.use(errorHandler);

const mockCreateToken = createLiveKitToken as jest.Mock;

// ─── POST /api/livekit/token ──────────────────────────────────────────────────

describe("POST /api/livekit/token", () => {
  beforeEach(() => jest.clearAllMocks());

  const validBody = {
    roomName: "vv-test-room-abc",
    participantName: "Alice",
    canPublish: false,
  };

  it("should return 200 with a token", async () => {
    mockCreateToken.mockResolvedValue("mock-jwt-token");

    const res = await request(app).post("/api/livekit/token").send(validBody);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token", "mock-jwt-token");
  });

  it("should call createLiveKitToken with correct arguments", async () => {
    mockCreateToken.mockResolvedValue("mock-jwt-token");

    await request(app).post("/api/livekit/token").send(validBody);

    expect(mockCreateToken).toHaveBeenCalledWith(
      "vv-test-room-abc",
      "Alice",
      false
    );
  });

  it("should default canPublish to false when not provided", async () => {
    mockCreateToken.mockResolvedValue("mock-jwt-token");

    const { canPublish: _c, ...bodyWithoutCanPublish } = validBody;
    await request(app).post("/api/livekit/token").send(bodyWithoutCanPublish);

    expect(mockCreateToken).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      false
    );
  });

  it("should return 400 when roomName is missing", async () => {
    const res = await request(app)
      .post("/api/livekit/token")
      .send({ participantName: "Alice" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when participantName is missing", async () => {
    const res = await request(app)
      .post("/api/livekit/token")
      .send({ roomName: "vv-test-room" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when participantName exceeds 50 chars", async () => {
    const res = await request(app)
      .post("/api/livekit/token")
      .send({ ...validBody, participantName: "a".repeat(51) });

    expect(res.status).toBe(400);
  });

  it("should propagate errors from createLiveKitToken", async () => {
    mockCreateToken.mockRejectedValue(new Error("LiveKit credentials not configured"));

    const res = await request(app).post("/api/livekit/token").send(validBody);

    expect(res.status).toBe(500);
  });
});

import request from "supertest";
import express from "express";
import { moderationRouter } from "../../../apps/server/src/routes/moderation";
import { errorHandler } from "../../../apps/server/src/middleware/error-handler";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/services/ai.service", () => ({
  moderateMessage: jest.fn(),
}));

// ─── SETUP ───────────────────────────────────────────────────────────────────

import { moderateMessage } from "../../../apps/server/src/services/ai.service";

const app = express();
app.use(express.json());
app.use("/api/moderation", moderationRouter);
app.use(errorHandler);

const mockModerateMessage = moderateMessage as jest.Mock;

// ─── POST /api/moderation/check ───────────────────────────────────────────────

describe("POST /api/moderation/check", () => {
  beforeEach(() => jest.clearAllMocks());

  const validBody = {
    messageText: "Hello everyone, this is a nice message!",
    userId: "user-1",
    roomId: "room-1",
  };

  it("should return 200 with moderation result for a safe message", async () => {
    mockModerateMessage.mockResolvedValue({
      riskScore: 0.05,
      action: "allow",
      reason: null,
    });

    const res = await request(app).post("/api/moderation/check").send(validBody);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("riskScore");
    expect(res.body).toHaveProperty("action");
    expect(res.body.action).toBe("allow");
  });

  it("should return 200 with warn action for borderline message", async () => {
    mockModerateMessage.mockResolvedValue({
      riskScore: 0.35,
      action: "warn",
      reason: "Slightly aggressive tone",
    });

    const res = await request(app).post("/api/moderation/check").send(validBody);

    expect(res.status).toBe(200);
    expect(res.body.action).toBe("warn");
    expect(res.body.riskScore).toBe(0.35);
  });

  it("should return 200 with remove action for harmful message", async () => {
    mockModerateMessage.mockResolvedValue({
      riskScore: 0.9,
      action: "remove",
      reason: "Hate speech detected",
    });

    const res = await request(app)
      .post("/api/moderation/check")
      .send({ ...validBody, messageText: "Harmful content here" });

    expect(res.status).toBe(200);
    expect(res.body.action).toBe("remove");
  });

  it("should return 400 when messageText is missing", async () => {
    const res = await request(app)
      .post("/api/moderation/check")
      .send({ userId: "user-1", roomId: "room-1" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when userId is missing", async () => {
    const res = await request(app)
      .post("/api/moderation/check")
      .send({ messageText: "Hello", roomId: "room-1" });

    expect(res.status).toBe(400);
  });

  it("should return 400 when messageText exceeds 2000 chars", async () => {
    const res = await request(app)
      .post("/api/moderation/check")
      .send({ ...validBody, messageText: "a".repeat(2001) });

    expect(res.status).toBe(400);
  });

  it("should call moderateMessage with the correct input", async () => {
    mockModerateMessage.mockResolvedValue({ riskScore: 0, action: "allow" });

    await request(app).post("/api/moderation/check").send(validBody);

    expect(mockModerateMessage).toHaveBeenCalledWith({
      messageText: validBody.messageText,
      userId: validBody.userId,
      roomId: validBody.roomId,
    });
  });
});

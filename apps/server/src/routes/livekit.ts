import { Router } from "express";
import { z } from "zod";
import { createLiveKitToken } from "../lib/livekit";
import { requireAuth, type AuthRequest } from "../middleware/auth";

export const livekitRouter = Router();

// POST /api/livekit/token
const tokenSchema = z.object({
  roomName: z.string().min(1),
  participantName: z.string().min(1).max(50),
  canPublish: z.boolean().optional(),
});

livekitRouter.post("/token", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = tokenSchema.parse(req.body);
    const token = await createLiveKitToken(
      data.roomName,
      data.participantName,
      data.canPublish ?? false
    );
    res.json({ token });
  } catch (err) {
    next(err);
  }
});

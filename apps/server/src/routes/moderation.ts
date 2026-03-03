import { Router } from "express";
import { z } from "zod";
import { moderateMessage } from "../services/ai.service";

export const moderationRouter = Router();

// POST /api/moderation/check
const checkSchema = z.object({
  messageText: z.string().max(2000),
  userId: z.string(),
  roomId: z.string(),
});

moderationRouter.post("/check", async (req, res, next) => {
  try {
    const data = checkSchema.parse(req.body);
    const result = await moderateMessage(data);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

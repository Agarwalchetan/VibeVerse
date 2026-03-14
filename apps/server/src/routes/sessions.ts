import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { generateMoodSession } from "../services/ai.service";
import { requireAuth, AuthRequest } from "../middleware/auth";

export const sessionRouter = Router();

// POST /api/sessions — generate a mood session
const createSessionSchema = z.object({
  userId: z.string(),
  mood: z.enum([
    "tired", "angry", "motivated", "heartbroken",
    "bored", "lonely", "happy", "anxious", "calm", "excited",
  ]),
  energyLevel: z.number().min(1).max(5),
  musicPreferences: z.array(z.string()).optional(),
});

sessionRouter.post("/", async (req, res, next) => {
  try {
    const data = createSessionSchema.parse(req.body);

    // Get recent mood history for personalization
    const recentHistory = await prisma.moodHistory.findMany({
      where: { userId: data.userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { mood: true },
    });

    const userHistory = recentHistory.map((h: { mood: string }) => h.mood);

    // Generate AI session
    const aiOutput = await generateMoodSession({
      mood: data.mood as any,
      energyLevel: data.energyLevel as any,
      userHistory: userHistory as any[],
      timeOfDay: getTimeOfDay(),
      musicPreferences: (data.musicPreferences as any[]) ?? ["lofi"],
    });

    // Save to DB
    const session = await prisma.moodSession.create({
      data: {
        userId: data.userId,
        mood: data.mood as any,
        energyLevel: data.energyLevel,
        title: aiOutput.title,
        themeColor: aiOutput.themeColor,
        encouragementMessage: aiOutput.encouragementMessage,
        aiIntro: aiOutput.aiIntro,
        contentJson: {
          microInteraction: aiOutput.microInteraction,
          quoteCard: aiOutput.quoteCard,
          // Spotify/YouTube embeds — populated client-side via their APIs
          spotifyEmbeds: [],
          youtubeClip: null,
        },
      },
    });

    // Log mood history
    await prisma.moodHistory.create({
      data: {
        userId: data.userId,
        mood: data.mood as any,
        energyLevel: data.energyLevel,
        timeOfDay: getTimeOfDay(),
      },
    });

    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
});

// GET /api/sessions/:userId — get user's session history
sessionRouter.get("/user/:userId", async (req, res, next) => {
  try {
    const sessions = await prisma.moodSession.findMany({
      where: { userId: req.params.userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/sessions/:id/complete
sessionRouter.patch("/:id/complete", requireAuth, async (req: AuthRequest, res, next): Promise<void> => {
  try {
    // 1. Fetch the session to verify ownership
    const existingSession = await prisma.moodSession.findUnique({
      where: { id: req.params.id },
      select: { userId: true },
    });

    if (!existingSession) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    if (existingSession.userId !== req.userId) {
      res.status(403).json({ error: "Unauthorized: You do not own this session" });
      return;
    }

    // 2. Update session
    const session = await prisma.moodSession.update({
      where: { id: req.params.id },
      data: { completed: true, completedAt: new Date() },
    });

    // Grant XP
    await prisma.profile.updateMany({
      where: { userId: req.userId },
      data: { xp: { increment: 25 } },
    });

    res.json({ session });
  } catch (err) {
    next(err);
  }
});

function getTimeOfDay(): "morning" | "afternoon" | "evening" | "night" {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

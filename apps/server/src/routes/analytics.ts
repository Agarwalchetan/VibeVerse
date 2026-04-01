import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import type { AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error-handler";

export const analyticsRouter = Router();

// GET /api/analytics/user/:userId
analyticsRouter.get("/user/:userId", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.params.userId;

    // Users may only access their own analytics
    if (req.userId !== userId) {
      return next(new AppError("Forbidden", 403));
    }

    const [moodHistory, profile, roomStats] = await Promise.all([
      prisma.moodHistory.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 30,
        select: { mood: true, energyLevel: true, createdAt: true },
      }),
      prisma.profile.findUnique({
        where: { userId },
        select: { xp: true, level: true, currentStreak: true },
      }),
      prisma.roomParticipant.count({ where: { userId } }),
    ]);

    const completedCount = await prisma.moodSession.count({
      where: { userId, completed: true },
    });
    const totalCount = await prisma.moodSession.count({ where: { userId } });

    // Most frequent mood
    const moodFreq: Record<string, number> = {};
    for (const h of moodHistory) {
      moodFreq[h.mood] = (moodFreq[h.mood] || 0) + 1;
    }
    const mostFrequentMood =
      Object.entries(moodFreq).sort(([, a], [, b]) => b - a)[0]?.[0] ?? "calm";

    res.json({
      moodTrend: moodHistory.map((h: { mood: string; energyLevel: number; createdAt: Date }) => ({
        date: h.createdAt.toISOString().split("T")[0],
        mood: h.mood,
        energyLevel: h.energyLevel,
      })),
      mostFrequentMood,
      sessionCompletionRate:
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
      totalSessions: totalCount,
      totalRoomsJoined: roomStats,
      currentStreak: profile?.currentStreak ?? 0,
      xp: profile?.xp ?? 0,
      level: profile?.level ?? 1,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/global — platform-wide stats
analyticsRouter.get("/global", async (_req, res, next) => {
  try {
    const [totalUsers, activeRooms, todayMoods] = await Promise.all([
      prisma.user.count(),
      prisma.room.count({ where: { isActive: true } }),
      prisma.moodHistory.groupBy({
        by: ["mood"],
        _count: { mood: true },
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
        orderBy: { _count: { mood: "desc" } },
        take: 5,
      }),
    ]);

    res.json({ totalUsers, activeRooms, topMoodsToday: todayMoods });
  } catch (err) {
    next(err);
  }
});

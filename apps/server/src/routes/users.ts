import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, optionalAuth } from "../middleware/auth";
import type { AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error-handler";

export const userRouter = Router();

// GET /api/users/me — get authenticated user's full profile
userRouter.get("/me", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        profile: true,
        achievements: true,
      },
    });

    if (!user) throw new AppError("User not found", 404);

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/me — update profile
const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  username: z.string().min(2).max(30).regex(/^[a-z0-9_]+$/).optional(),
  bio: z.string().max(160).optional(),
  avatarUrl: z.string().url().optional(),
});

userRouter.patch("/me", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = updateProfileSchema.parse(req.body);

    // Check username uniqueness if provided
    if (data.username) {
      const existing = await prisma.profile.findFirst({
        where: { username: data.username, NOT: { userId: req.userId } },
      });
      if (existing) throw new AppError("Username already taken", 409);
    }

    const profile = await prisma.profile.update({
      where: { userId: req.userId },
      data,
    });

    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/onboarding — save onboarding data and mark complete
const onboardingSchema = z.object({
  initialMood: z.enum([
    "tired", "angry", "motivated", "heartbroken",
    "bored", "lonely", "happy", "anxious", "calm", "excited",
  ]),
  energyLevel: z.number().min(1).max(5),
  personalityType: z.string().optional(),
  musicGenres: z.array(z.string()).optional(),
  copingStrategies: z.array(z.string()).optional(),
});

userRouter.post(
  "/onboarding",
  requireAuth,
  async (req: AuthRequest, res, next) => {
    try {
      const data = onboardingSchema.parse(req.body);

      // Update profile with onboarding data
      await prisma.profile.update({
        where: { userId: req.userId },
        data: {
          onboardingComplete: true,
          ...(data.personalityType
            ? { personalityType: data.personalityType }
            : {}),
          ...(data.musicGenres ? { musicPreferences: data.musicGenres } : {}),
          ...(data.copingStrategies
            ? { copingStrategies: data.copingStrategies }
            : {}),
        },
      });

      // Log initial mood history
      await prisma.moodHistory.create({
        data: {
          userId: req.userId!,
          mood: data.initialMood as any,
          energyLevel: data.energyLevel,
          timeOfDay: getTimeOfDay(),
        },
      });

      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/users/:id — public profile (limited fields)
userRouter.get("/:id", optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const profile = await prisma.profile.findFirst({
      where: { userId: req.params.id },
      select: {
        displayName: true,
        username: true,
        avatarUrl: true,
        bio: true,
        xp: true,
        level: true,
        streakDays: true,
        createdAt: true,
      },
    });

    if (!profile) throw new AppError("Profile not found", 404);

    res.json({ profile });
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

import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { generateRoomTopic } from "../services/ai.service";
import { createLiveKitToken, generateRoomName } from "../lib/livekit";
import { AppError } from "../middleware/error-handler";

export const roomRouter = Router();

// GET /api/rooms — list active rooms (with optional mood filter)
roomRouter.get("/", async (req, res, next) => {
  try {
    const mood = req.query.mood as string | undefined;

    const rooms = await prisma.room.findMany({
      where: {
        isActive: true,
        ...(mood ? { moodTag: mood as any } : {}),
      },
      include: {
        _count: { select: { participants: { where: { leftAt: null } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    res.json({ rooms });
  } catch (err) {
    next(err);
  }
});

// GET /api/rooms/:id — get room details
roomRouter.get("/:id", async (req, res, next) => {
  try {
    const room = await prisma.room.findUnique({
      where: { id: req.params.id },
      include: {
        _count: { select: { participants: { where: { leftAt: null } } } },
      },
    });

    if (!room) throw new AppError("Room not found", 404);

    res.json({ room });
  } catch (err) {
    next(err);
  }
});

// POST /api/rooms — create a new room
const createRoomSchema = z.object({
  name: z.string().min(3).max(80),
  type: z.enum(["ai_dj", "vent", "debate", "storytelling", "lofi_chill"]),
  moodTag: z.enum([
    "tired", "angry", "motivated", "heartbroken",
    "bored", "lonely", "happy", "anxious", "calm", "excited",
  ]),
  energyLevel: z.enum(["low", "medium", "high"]).optional(),
  maxParticipants: z.number().min(2).max(200).optional(),
  isPrivate: z.boolean().optional(),
  creatorId: z.string().optional(),
});

roomRouter.post("/", async (req, res, next) => {
  try {
    const data = createRoomSchema.parse(req.body);

    // Generate AI topic
    let aiTopic = "What's on your mind right now?";
    let aiFollowUps: string[] = [];

    try {
      const topicResult = await generateRoomTopic({
        roomMood: data.moodTag,
        roomType: data.type,
        participantCount: 0,
        timeOfDay: getTimeOfDay(),
      });
      aiTopic = topicResult.conversationStarter;
      aiFollowUps = topicResult.followUpPrompts;
    } catch {
      // Fallback if AI fails
    }

    const livekitRoomName = generateRoomName();

    const room = await prisma.room.create({
      data: {
        name: data.name,
        type: data.type,
        moodTag: data.moodTag,
        energyLevel: data.energyLevel ?? "medium",
        aiTopic,
        aiFollowUps,
        maxParticipants: data.maxParticipants ?? 50,
        isPrivate: data.isPrivate ?? false,
        creatorId: data.creatorId,
        livekitRoomName,
      },
    });

    res.status(201).json({ room });
  } catch (err) {
    next(err);
  }
});

// POST /api/rooms/:id/join — get LiveKit token to join a room
const joinSchema = z.object({
  userId: z.string(),
  displayName: z.string().min(1).max(50),
  canSpeak: z.boolean().optional(),
});

roomRouter.post("/:id/join", async (req, res, next) => {
  try {
    const data = joinSchema.parse(req.body);

    const room = await prisma.room.findUnique({
      where: { id: req.params.id },
      include: {
        _count: { select: { participants: { where: { leftAt: null } } } },
      },
    });

    if (!room) throw new AppError("Room not found", 404);
    if (!room.isActive) throw new AppError("Room is no longer active", 410);
    if (room._count.participants >= room.maxParticipants) {
      throw new AppError("Room is full", 429);
    }

    const livekitToken = await createLiveKitToken(
      room.livekitRoomName ?? room.id,
      data.displayName,
      data.canSpeak ?? false
    );

    // Track participant
    await prisma.roomParticipant.upsert({
      where: { roomId_userId: { roomId: room.id, userId: data.userId } },
      create: {
        roomId: room.id,
        userId: data.userId,
        displayName: data.displayName,
        isAnonymous: true,
      },
      update: { leftAt: null, displayName: data.displayName },
    });

    res.json({ livekitToken, room });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/rooms/:id/leave
roomRouter.delete("/:id/leave", async (req, res, next) => {
  try {
    const { userId } = req.body as { userId: string };

    await prisma.roomParticipant.updateMany({
      where: { roomId: req.params.id, userId },
      data: { leftAt: new Date() },
    });

    res.json({ success: true });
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

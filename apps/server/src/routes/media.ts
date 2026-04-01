import { Router } from "express";
import { z } from "zod";
import { getTracksForMood } from "../services/spotify.service";
import { getVideosForMood } from "../services/youtube.service";

export const mediaRouter = Router();

// ─── VALIDATION SCHEMAS ──────────────────────────────────────────────────────

const moodSchema = z.enum([
  "tired",
  "angry",
  "motivated",
  "heartbroken",
  "bored",
  "lonely",
  "happy",
  "anxious",
  "calm",
  "excited",
]);

const energySchema = z.coerce.number().min(1).max(5).default(3);

// ─── GET /api/media/spotify ──────────────────────────────────────────────────

/**
 * Get Spotify tracks for a mood
 * Query params:
 *   - mood: required, one of 10 mood types
 *   - energy: optional, 1-5 (default 3)
 */
mediaRouter.get("/spotify", async (req, res, next) => {
  try {
    const mood = moodSchema.parse(req.query.mood);
    const energy = energySchema.parse(req.query.energy);

    const result = await getTracksForMood(mood, energy as 1 | 2 | 3 | 4 | 5);

    res.json({
      tracks: result.tracks,
      source: result.source,
      mood,
      energy,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({
        error: "Invalid parameters",
        details: err.errors,
      });
      return;
    }
    next(err);
  }
});

// ─── GET /api/media/youtube ──────────────────────────────────────────────────

/**
 * Get YouTube videos for a mood
 * Query params:
 *   - mood: required, one of 10 mood types
 */
mediaRouter.get("/youtube", async (req, res, next) => {
  try {
    const mood = moodSchema.parse(req.query.mood);

    const result = await getVideosForMood(mood);

    res.json({
      videos: result.videos,
      source: result.source,
      mood,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({
        error: "Invalid parameters",
        details: err.errors,
      });
      return;
    }
    next(err);
  }
});

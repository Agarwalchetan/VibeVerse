import {
  buildMoodSessionPrompt,
  buildRoomTopicPrompt,
  buildModerationPrompt,
  buildRoomSummaryPrompt,
  buildSilenceBreakerPrompt,
} from "@vibeverse/ai-prompts";
import type {
  MoodSessionGeneratorInput,
  RoomTopicGeneratorInput,
  RoomTopicGeneratorOutput,
  ModerationInput,
  ModerationOutput,
  RoomSummaryInput,
  RoomSummaryOutput,
} from "@vibeverse/shared-types";
import { generateJSON, generateText } from "../lib/ai-client";

// ─── MOOD SESSION GENERATOR ───────────────────────────────────────────────────

interface MoodSessionAIOutput {
  title: string;
  themeColor: string;
  encouragementMessage: string;
  aiIntro: string;
  microInteraction: {
    type: string;
    title: string;
    instruction: string;
    durationSeconds: number;
  };
  quoteCard: {
    quote: string;
    author: string;
    theme: string;
  };
}

export async function generateMoodSession(
  input: MoodSessionGeneratorInput
): Promise<MoodSessionAIOutput> {
  const prompt = buildMoodSessionPrompt(input);
  return generateJSON<MoodSessionAIOutput>(prompt);
}

// ─── ROOM TOPIC GENERATOR ─────────────────────────────────────────────────────

export async function generateRoomTopic(
  input: RoomTopicGeneratorInput
): Promise<RoomTopicGeneratorOutput> {
  const prompt = buildRoomTopicPrompt(input);
  return generateJSON<RoomTopicGeneratorOutput>(prompt);
}

// ─── MODERATION ───────────────────────────────────────────────────────────────

export async function moderateMessage(
  input: ModerationInput
): Promise<ModerationOutput> {
  // Fast check: if message is short and safe-looking, skip AI
  const text = input.messageText.trim();
  if (text.length < 3) {
    return { riskScore: 0, action: "allow" as const };
  }

  const prompt = buildModerationPrompt(input);
  return generateJSON<ModerationOutput>(prompt);
}

// ─── ROOM SUMMARY ─────────────────────────────────────────────────────────────

export async function generateRoomSummary(
  input: RoomSummaryInput
): Promise<RoomSummaryOutput> {
  const prompt = buildRoomSummaryPrompt(input);
  return generateJSON<RoomSummaryOutput>(prompt);
}

// ─── SILENCE BREAKER ──────────────────────────────────────────────────────────

export async function generateSilenceBreaker(
  mood: string,
  roomType: string
): Promise<string> {
  const prompt = buildSilenceBreakerPrompt(mood, roomType);
  return generateText(prompt, 50);
}

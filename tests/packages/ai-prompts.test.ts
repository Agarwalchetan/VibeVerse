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
  ModerationInput,
  RoomSummaryInput,
  ChatMessage,
} from "@vibeverse/shared-types";

// ─── buildMoodSessionPrompt ───────────────────────────────────────────────────

describe("buildMoodSessionPrompt", () => {
  const baseInput: MoodSessionGeneratorInput = {
    mood: "happy",
    energyLevel: 4,
    timeOfDay: "morning",
    musicPreferences: ["lofi", "pop"],
  };

  it("should return a non-empty string", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("should include the mood in the output", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).toContain("happy");
  });

  it("should include the energy level", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).toContain("4");
  });

  it("should include time of day", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).toContain("morning");
  });

  it("should include music preferences", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).toContain("lofi");
    expect(result).toContain("pop");
  });

  it("should NOT include history note when userHistory is absent", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).not.toContain("recent mood history");
  });

  it("should include history note when userHistory is provided", () => {
    const inputWithHistory: MoodSessionGeneratorInput = {
      ...baseInput,
      userHistory: ["calm", "anxious", "bored"],
    };
    const result = buildMoodSessionPrompt(inputWithHistory);
    expect(result).toContain("recent mood history");
    expect(result).toContain("calm");
  });

  it("should include JSON schema instructions", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).toContain("title");
    expect(result).toContain("themeColor");
    expect(result).toContain("microInteraction");
    expect(result).toContain("quoteCard");
  });

  it("should end with a JSON-only instruction", () => {
    const result = buildMoodSessionPrompt(baseInput);
    expect(result).toContain("Return ONLY valid JSON");
  });
});

// ─── buildRoomTopicPrompt ─────────────────────────────────────────────────────

describe("buildRoomTopicPrompt", () => {
  const baseInput: RoomTopicGeneratorInput = {
    roomMood: "calm",
    roomType: "lofi_chill",
    participantCount: 5,
    timeOfDay: "evening",
  };

  it("should return a non-empty string", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should include the room mood", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result).toContain("calm");
  });

  it("should include the room type", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result).toContain("lofi_chill");
  });

  it("should include participant count", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result).toContain("5");
  });

  it("should include time of day", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result).toContain("evening");
  });

  it("should include all room type descriptions", () => {
    const roomTypes: RoomTopicGeneratorInput["roomType"][] = [
      "ai_dj", "vent", "debate", "storytelling", "lofi_chill",
    ];
    roomTypes.forEach((roomType) => {
      const result = buildRoomTopicPrompt({ ...baseInput, roomType });
      expect(result).toContain(roomType);
    });
  });

  it("should include JSON schema for conversationStarter and followUpPrompts", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result).toContain("conversationStarter");
    expect(result).toContain("followUpPrompts");
    expect(result).toContain("ambientSuggestion");
  });

  it("should end with a JSON-only instruction", () => {
    const result = buildRoomTopicPrompt(baseInput);
    expect(result).toContain("Return ONLY valid JSON");
  });
});

// ─── buildModerationPrompt ───────────────────────────────────────────────────

describe("buildModerationPrompt", () => {
  const baseInput: ModerationInput = {
    messageText: "Hey everyone, how are you doing?",
    userId: "user-1",
    roomId: "room-1",
  };

  it("should return a non-empty string", () => {
    const result = buildModerationPrompt(baseInput);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should include the message text", () => {
    const result = buildModerationPrompt(baseInput);
    expect(result).toContain("Hey everyone, how are you doing?");
  });

  it("should include scoring guide", () => {
    const result = buildModerationPrompt(baseInput);
    expect(result).toContain("riskScore");
    expect(result).toContain("action");
  });

  it("should include all moderation actions", () => {
    const result = buildModerationPrompt(baseInput);
    expect(result).toContain("allow");
    expect(result).toContain("warn");
    expect(result).toContain("mute");
    expect(result).toContain("remove");
    expect(result).toContain("flag");
  });

  it("should end with JSON-only instruction", () => {
    const result = buildModerationPrompt(baseInput);
    expect(result).toContain("Return ONLY valid JSON");
  });
});

// ─── buildRoomSummaryPrompt ──────────────────────────────────────────────────

describe("buildRoomSummaryPrompt", () => {
  const makeMessage = (id: string, content: string, flagged = false): ChatMessage => ({
    id,
    roomId: "room-1",
    userId: "user-1",
    displayName: "Alice",
    content,
    isAnonymous: false,
    flagged,
    createdAt: new Date(),
  });

  const baseInput: RoomSummaryInput = {
    roomId: "room-1",
    messages: [
      makeMessage("m1", "This is great!"),
      makeMessage("m2", "I feel so much better now"),
      makeMessage("m3", "This should be excluded", true), // flagged
    ],
    duration: 30,
    mood: "happy",
  };

  it("should return a non-empty string", () => {
    const result = buildRoomSummaryPrompt(baseInput);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should include the room mood", () => {
    const result = buildRoomSummaryPrompt(baseInput);
    expect(result).toContain("happy");
  });

  it("should include the duration", () => {
    const result = buildRoomSummaryPrompt(baseInput);
    expect(result).toContain("30");
  });

  it("should include non-flagged message content", () => {
    const result = buildRoomSummaryPrompt(baseInput);
    expect(result).toContain("This is great!");
    expect(result).toContain("I feel so much better now");
  });

  it("should exclude flagged messages", () => {
    const result = buildRoomSummaryPrompt(baseInput);
    expect(result).not.toContain("This should be excluded");
  });

  it("should include JSON schema for summary and keyQuotes", () => {
    const result = buildRoomSummaryPrompt(baseInput);
    expect(result).toContain("summary");
    expect(result).toContain("keyQuotes");
    expect(result).toContain("emotionalTone");
  });

  it("should handle empty messages array", () => {
    const result = buildRoomSummaryPrompt({ ...baseInput, messages: [] });
    expect(result.length).toBeGreaterThan(0);
  });
});

// ─── buildSilenceBreakerPrompt ───────────────────────────────────────────────

describe("buildSilenceBreakerPrompt", () => {
  it("should return a non-empty string", () => {
    const result = buildSilenceBreakerPrompt("calm", "lofi_chill");
    expect(result.length).toBeGreaterThan(0);
  });

  it("should include the mood", () => {
    const result = buildSilenceBreakerPrompt("anxious", "vent");
    expect(result).toContain("anxious");
  });

  it("should include the room type", () => {
    const result = buildSilenceBreakerPrompt("excited", "debate");
    expect(result).toContain("debate");
  });

  it("should mention 90 seconds", () => {
    const result = buildSilenceBreakerPrompt("happy", "ai_dj");
    expect(result).toContain("90");
  });

  it("should instruct to return only the message text (no JSON)", () => {
    const result = buildSilenceBreakerPrompt("tired", "lofi_chill");
    expect(result).toContain("no JSON");
  });
});

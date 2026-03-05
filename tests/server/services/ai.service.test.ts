import {
  generateMoodSession,
  generateRoomTopic,
  moderateMessage,
  generateRoomSummary,
  generateSilenceBreaker,
} from "../../../apps/server/src/services/ai.service";

// ─── MOCKS ───────────────────────────────────────────────────────────────────

jest.mock("../../../apps/server/src/lib/ai-client", () => ({
  generateJSON: jest.fn(),
  generateText: jest.fn(),
}));

import { generateJSON, generateText } from "../../../apps/server/src/lib/ai-client";

const mockGenerateJSON = generateJSON as jest.Mock;
const mockGenerateText = generateText as jest.Mock;

// ─── generateMoodSession ──────────────────────────────────────────────────────

describe("generateMoodSession", () => {
  beforeEach(() => jest.clearAllMocks());

  const input = {
    mood: "calm" as const,
    energyLevel: 3 as const,
    timeOfDay: "evening" as const,
    musicPreferences: ["lofi" as const],
  };

  const mockOutput = {
    title: "Evening Serenity",
    themeColor: "#8B5CF6",
    encouragementMessage: "You're doing great.",
    aiIntro: "Let's breathe together.",
    microInteraction: {
      type: "breathing",
      title: "4-7-8 Breathing",
      instruction: "Inhale 4, hold 7, exhale 8",
      durationSeconds: 120,
    },
    quoteCard: {
      quote: "Every storm runs out of rain.",
      author: "Maya Angelou",
      theme: "resilience",
    },
  };

  it("should call generateJSON and return the result", async () => {
    mockGenerateJSON.mockResolvedValue(mockOutput);

    const result = await generateMoodSession(input);

    expect(mockGenerateJSON).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockOutput);
  });

  it("should pass a prompt that contains the mood", async () => {
    mockGenerateJSON.mockResolvedValue(mockOutput);

    await generateMoodSession(input);

    const promptArg = mockGenerateJSON.mock.calls[0][0] as string;
    expect(promptArg).toContain("calm");
  });

  it("should propagate errors from generateJSON", async () => {
    mockGenerateJSON.mockRejectedValue(new Error("AI provider unavailable"));

    await expect(generateMoodSession(input)).rejects.toThrow("AI provider unavailable");
  });
});

// ─── generateRoomTopic ────────────────────────────────────────────────────────

describe("generateRoomTopic", () => {
  beforeEach(() => jest.clearAllMocks());

  const input = {
    roomMood: "happy" as const,
    roomType: "vent" as const,
    participantCount: 5,
    timeOfDay: "afternoon" as const,
  };

  const mockOutput = {
    conversationStarter: "What made you smile today?",
    followUpPrompts: ["Why that?", "How often?", "What next?"] as [string, string, string],
    ambientSuggestion: "uplifting lofi",
  };

  it("should call generateJSON and return the result", async () => {
    mockGenerateJSON.mockResolvedValue(mockOutput);

    const result = await generateRoomTopic(input);

    expect(result).toEqual(mockOutput);
  });

  it("should pass a prompt with roomMood and roomType", async () => {
    mockGenerateJSON.mockResolvedValue(mockOutput);

    await generateRoomTopic(input);

    const promptArg = mockGenerateJSON.mock.calls[0][0] as string;
    expect(promptArg).toContain("happy");
    expect(promptArg).toContain("vent");
  });
});

// ─── moderateMessage ──────────────────────────────────────────────────────────

describe("moderateMessage", () => {
  beforeEach(() => jest.clearAllMocks());

  const baseInput = {
    messageText: "Hello everyone!",
    userId: "user-1",
    roomId: "room-1",
  };

  it("should short-circuit and return allow for messages < 3 chars", async () => {
    const result = await moderateMessage({ ...baseInput, messageText: "ok" });

    expect(mockGenerateJSON).not.toHaveBeenCalled();
    expect(result).toEqual({ riskScore: 0, action: "allow" });
  });

  it("should short-circuit for empty string", async () => {
    const result = await moderateMessage({ ...baseInput, messageText: "" });

    expect(mockGenerateJSON).not.toHaveBeenCalled();
    expect(result.action).toBe("allow");
  });

  it("should call generateJSON for normal messages", async () => {
    mockGenerateJSON.mockResolvedValue({ riskScore: 0.05, action: "allow" });

    await moderateMessage(baseInput);

    expect(mockGenerateJSON).toHaveBeenCalledTimes(1);
  });

  it("should return the AI result for a normal message", async () => {
    const mockResult = { riskScore: 0.7, action: "remove", reason: "Hate speech" };
    mockGenerateJSON.mockResolvedValue(mockResult);

    const result = await moderateMessage({ ...baseInput, messageText: "some harmful text here" });

    expect(result).toEqual(mockResult);
  });

  it("should handle exactly 3-char messages as non-short-circuit", async () => {
    mockGenerateJSON.mockResolvedValue({ riskScore: 0, action: "allow" });

    await moderateMessage({ ...baseInput, messageText: "hey" });

    expect(mockGenerateJSON).toHaveBeenCalledTimes(1);
  });
});

// ─── generateRoomSummary ──────────────────────────────────────────────────────

describe("generateRoomSummary", () => {
  beforeEach(() => jest.clearAllMocks());

  const input = {
    roomId: "room-1",
    messages: [],
    duration: 30,
    mood: "calm" as const,
  };

  it("should call generateJSON and return the result", async () => {
    const mockOutput = {
      summary: "A calm and reflective room.",
      keyQuotes: ["Stay calm.", "All is well."],
      emotionalTone: "peaceful",
      participantCount: 4,
    };
    mockGenerateJSON.mockResolvedValue(mockOutput);

    const result = await generateRoomSummary(input);

    expect(mockGenerateJSON).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockOutput);
  });
});

// ─── generateSilenceBreaker ───────────────────────────────────────────────────

describe("generateSilenceBreaker", () => {
  beforeEach(() => jest.clearAllMocks());

  it("should call generateText and return the result", async () => {
    mockGenerateText.mockResolvedValue("Anyone want to share what they're listening to?");

    const result = await generateSilenceBreaker("calm", "lofi_chill");

    expect(mockGenerateText).toHaveBeenCalledTimes(1);
    expect(result).toBe("Anyone want to share what they're listening to?");
  });

  it("should pass max token limit of 50", async () => {
    mockGenerateText.mockResolvedValue("A short message.");

    await generateSilenceBreaker("happy", "debate");

    const [, maxTokens] = mockGenerateText.mock.calls[0];
    expect(maxTokens).toBe(50);
  });

  it("should pass a prompt containing the mood and roomType", async () => {
    mockGenerateText.mockResolvedValue("Let's get talking!");

    await generateSilenceBreaker("excited", "storytelling");

    const [prompt] = mockGenerateText.mock.calls[0];
    expect(prompt).toContain("excited");
    expect(prompt).toContain("storytelling");
  });
});

import {
  MoodType,
  EnergyLevel,
  RoomType,
  ModerationAction,
  UserProfile,
  OnboardingData,
  Room,
  ChatMessage,
} from "@vibeverse/shared-types";

describe("shared-types — MoodType", () => {
  const validMoods: MoodType[] = [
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
  ];

  it("should have exactly 10 mood types", () => {
    expect(validMoods).toHaveLength(10);
  });

  it("should include all expected mood values", () => {
    const expected = [
      "tired", "angry", "motivated", "heartbroken", "bored",
      "lonely", "happy", "anxious", "calm", "excited",
    ];
    expected.forEach((mood) => expect(validMoods).toContain(mood));
  });
});

describe("shared-types — EnergyLevel", () => {
  const validLevels: EnergyLevel[] = [1, 2, 3, 4, 5];

  it("should have exactly 5 energy levels", () => {
    expect(validLevels).toHaveLength(5);
  });

  it("should range from 1 to 5", () => {
    expect(Math.min(...validLevels)).toBe(1);
    expect(Math.max(...validLevels)).toBe(5);
  });
});

describe("shared-types — RoomType", () => {
  const validRoomTypes: RoomType[] = [
    "ai_dj",
    "vent",
    "debate",
    "storytelling",
    "lofi_chill",
  ];

  it("should have exactly 5 room types", () => {
    expect(validRoomTypes).toHaveLength(5);
  });

  it("should include all expected room type values", () => {
    const expected = ["ai_dj", "vent", "debate", "storytelling", "lofi_chill"];
    expected.forEach((rt) => expect(validRoomTypes).toContain(rt));
  });
});

describe("shared-types — ModerationAction", () => {
  const validActions: ModerationAction[] = ["allow", "warn", "mute", "remove", "flag"];

  it("should have exactly 5 moderation actions", () => {
    expect(validActions).toHaveLength(5);
  });

  it("should include all expected action values", () => {
    ["allow", "warn", "mute", "remove", "flag"].forEach((a) =>
      expect(validActions).toContain(a)
    );
  });
});

describe("shared-types — UserProfile shape", () => {
  it("should be constructable with required fields", () => {
    const profile: UserProfile = {
      id: "user-1",
      username: "testuser",
      personalityType: "ambivert",
      musicPreferences: ["lofi"],
      baselineEnergy: 3,
      isAnonymous: false,
      isVerified: false,
      level: 1,
      xp: 0,
      createdAt: new Date(),
    };
    expect(profile.username).toBe("testuser");
    expect(profile.personalityType).toBe("ambivert");
    expect(profile.baselineEnergy).toBe(3);
  });
});

describe("shared-types — OnboardingData shape", () => {
  it("should be constructable with all fields", () => {
    const data: OnboardingData = {
      currentMood: "calm",
      energyLevel: 2,
      personalityType: "introvert",
      musicPreferences: ["ambient"],
      helpStrategies: ["breathing", "journaling"],
    };
    expect(data.currentMood).toBe("calm");
    expect(data.energyLevel).toBe(2);
    expect(data.personalityType).toBe("introvert");
  });
});

describe("shared-types — Room shape", () => {
  it("should be constructable with required fields", () => {
    const room: Room = {
      id: "room-1",
      name: "Test Room",
      type: "lofi_chill",
      moodTag: "calm",
      energyLevel: "low",
      aiTopic: "Let's talk about finding peace",
      participantCount: 3,
      maxParticipants: 20,
      isActive: true,
      createdAt: new Date(),
    };
    expect(room.type).toBe("lofi_chill");
    expect(room.moodTag).toBe("calm");
    expect(room.energyLevel).toBe("low");
  });
});

describe("shared-types — ChatMessage shape", () => {
  it("should be constructable with required fields", () => {
    const msg: ChatMessage = {
      id: "msg-1",
      roomId: "room-1",
      userId: "user-1",
      displayName: "Alice",
      content: "Hello!",
      isAnonymous: false,
      flagged: false,
      createdAt: new Date(),
    };
    expect(msg.content).toBe("Hello!");
    expect(msg.isAnonymous).toBe(false);
    expect(msg.flagged).toBe(false);
  });
});

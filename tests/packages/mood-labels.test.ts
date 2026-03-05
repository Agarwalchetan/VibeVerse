import { MOOD_LABELS, ROOM_TYPE_LABELS } from "@vibeverse/ui";
import type { MoodType, RoomType } from "@vibeverse/shared-types";

const ALL_MOODS: MoodType[] = [
  "tired", "angry", "motivated", "heartbroken", "bored",
  "lonely", "happy", "anxious", "calm", "excited",
];

const ALL_ROOM_TYPES: RoomType[] = [
  "ai_dj", "vent", "debate", "storytelling", "lofi_chill",
];

describe("MOOD_LABELS", () => {
  it("should have an entry for every mood type", () => {
    ALL_MOODS.forEach((mood) => {
      expect(MOOD_LABELS).toHaveProperty(mood);
    });
  });

  it("should have exactly 10 entries", () => {
    expect(Object.keys(MOOD_LABELS)).toHaveLength(10);
  });

  it.each(ALL_MOODS)("%s — should have label, emoji, and description", (mood) => {
    const entry = MOOD_LABELS[mood];
    expect(entry).toHaveProperty("label");
    expect(entry).toHaveProperty("emoji");
    expect(entry).toHaveProperty("description");
  });

  it.each(ALL_MOODS)("%s — label and description should be non-empty strings", (mood) => {
    const entry = MOOD_LABELS[mood];
    expect(typeof entry.label).toBe("string");
    expect(entry.label.length).toBeGreaterThan(0);
    expect(typeof entry.description).toBe("string");
    expect(entry.description.length).toBeGreaterThan(0);
  });

  it.each(ALL_MOODS)("%s — emoji should be a non-empty string", (mood) => {
    const entry = MOOD_LABELS[mood];
    expect(typeof entry.emoji).toBe("string");
    expect(entry.emoji.length).toBeGreaterThan(0);
  });

  it("all labels should be unique", () => {
    const labels = ALL_MOODS.map((m) => MOOD_LABELS[m].label);
    const unique = new Set(labels);
    expect(unique.size).toBe(labels.length);
  });
});

describe("ROOM_TYPE_LABELS", () => {
  it("should have an entry for every room type", () => {
    ALL_ROOM_TYPES.forEach((rt) => {
      expect(ROOM_TYPE_LABELS).toHaveProperty(rt);
    });
  });

  it("should have exactly 5 entries", () => {
    expect(Object.keys(ROOM_TYPE_LABELS)).toHaveLength(5);
  });

  it.each(ALL_ROOM_TYPES)("%s — should have label, emoji, and description", (rt) => {
    const entry = ROOM_TYPE_LABELS[rt];
    expect(entry).toHaveProperty("label");
    expect(entry).toHaveProperty("emoji");
    expect(entry).toHaveProperty("description");
  });

  it.each(ALL_ROOM_TYPES)("%s — label and description should be non-empty strings", (rt) => {
    const entry = ROOM_TYPE_LABELS[rt];
    expect(typeof entry.label).toBe("string");
    expect(entry.label.length).toBeGreaterThan(0);
    expect(typeof entry.description).toBe("string");
    expect(entry.description.length).toBeGreaterThan(0);
  });
});

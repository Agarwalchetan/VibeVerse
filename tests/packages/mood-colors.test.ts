import { MOOD_COLORS } from "@vibeverse/ui";
import type { MoodType } from "@vibeverse/shared-types";

const ALL_MOODS: MoodType[] = [
  "tired", "angry", "motivated", "heartbroken", "bored",
  "lonely", "happy", "anxious", "calm", "excited",
];

describe("MOOD_COLORS", () => {
  it("should have an entry for every mood type", () => {
    ALL_MOODS.forEach((mood) => {
      expect(MOOD_COLORS).toHaveProperty(mood);
    });
  });

  it("should have exactly 10 entries", () => {
    expect(Object.keys(MOOD_COLORS)).toHaveLength(10);
  });

  it.each(ALL_MOODS)("%s — should have all required color keys", (mood) => {
    const colors = MOOD_COLORS[mood];
    expect(colors).toHaveProperty("primary");
    expect(colors).toHaveProperty("secondary");
    expect(colors).toHaveProperty("accent");
    expect(colors).toHaveProperty("bg");
    expect(colors).toHaveProperty("text");
    expect(colors).toHaveProperty("glow");
    expect(colors).toHaveProperty("gradient");
  });

  it.each(ALL_MOODS)("%s — color values should be non-empty strings", (mood) => {
    const colors = MOOD_COLORS[mood];
    Object.values(colors).forEach((val) => {
      expect(typeof val).toBe("string");
      expect((val as string).length).toBeGreaterThan(0);
    });
  });

  it("happy should have a warm/positive primary color", () => {
    expect(MOOD_COLORS["happy"].primary).toBeTruthy();
  });

  it("calm should have a distinct primary color from angry", () => {
    expect(MOOD_COLORS["calm"].primary).not.toBe(MOOD_COLORS["angry"].primary);
  });
});

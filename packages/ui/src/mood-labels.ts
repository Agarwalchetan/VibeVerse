import type { MoodType, RoomType } from "@vibeverse/shared-types";

export const MOOD_LABELS: Record<MoodType, { label: string; emoji: string; description: string }> = {
  tired: { label: "Tired", emoji: "😴", description: "Running on empty" },
  angry: { label: "Angry", emoji: "🔥", description: "Fired up" },
  motivated: { label: "Motivated", emoji: "⚡", description: "Ready to go" },
  heartbroken: { label: "Heartbroken", emoji: "💔", description: "Feeling the weight" },
  bored: { label: "Bored", emoji: "🌀", description: "Need something" },
  lonely: { label: "Lonely", emoji: "🌙", description: "Just you and the night" },
  happy: { label: "Happy", emoji: "✨", description: "In a good place" },
  anxious: { label: "Anxious", emoji: "🌊", description: "Mind won't stop" },
  calm: { label: "Calm", emoji: "🌿", description: "Still and settled" },
  excited: { label: "Excited", emoji: "🚀", description: "Something's happening" },
};

export const ROOM_TYPE_LABELS: Record<RoomType, { label: string; emoji: string; description: string }> = {
  ai_dj: { label: "AI DJ Room", emoji: "🎧", description: "Music-driven collective energy" },
  vent: { label: "Vent Room", emoji: "🫧", description: "Safe space to let it out" },
  debate: { label: "Debate Arena", emoji: "⚔️", description: "Ideas collide here" },
  storytelling: { label: "Story Stage", emoji: "📖", description: "Real stories, real people" },
  lofi_chill: { label: "LoFi Chill", emoji: "☁️", description: "Exist together quietly" },
};

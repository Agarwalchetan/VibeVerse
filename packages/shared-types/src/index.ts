// ─── MOOD TYPES ──────────────────────────────────────────────────────────────

export type MoodType =
  | "tired"
  | "angry"
  | "motivated"
  | "heartbroken"
  | "bored"
  | "lonely"
  | "happy"
  | "anxious"
  | "calm"
  | "excited";

export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export type MusicPreference =
  | "lofi"
  | "hiphop"
  | "pop"
  | "ambient"
  | "classical"
  | "rock"
  | "rnb"
  | "electronic";

export type PersonalityType = "introvert" | "extrovert" | "ambivert";

// ─── USER TYPES ──────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  username: string;
  avatarUrl?: string;
  personalityType: PersonalityType;
  musicPreferences: MusicPreference[];
  baselineEnergy: EnergyLevel;
  isAnonymous: boolean;
  isVerified: boolean;
  level: number;
  xp: number;
  createdAt: Date;
}

export interface OnboardingData {
  currentMood: MoodType;
  energyLevel: EnergyLevel;
  personalityType: PersonalityType;
  musicPreferences: MusicPreference[];
  helpStrategies: string[];
}

// ─── MOOD SESSION TYPES ───────────────────────────────────────────────────────

export interface MoodSessionContent {
  spotifyEmbeds: SpotifyEmbed[];
  youtubeClip: YoutubeClip;
  quoteCard: QuoteCard;
  microInteraction: MicroInteraction;
  aiIntro: string;
}

export interface SpotifyEmbed {
  trackId: string;
  trackName: string;
  artist: string;
  embedUrl: string;
}

export interface YoutubeClip {
  videoId: string;
  title: string;
  embedUrl: string;
  startAt?: number;
}

export interface QuoteCard {
  quote: string;
  author: string;
  theme: string;
}

export type MicroInteractionType =
  | "breathing"
  | "reflection"
  | "challenge"
  | "gratitude"
  | "affirmation";

export interface MicroInteraction {
  type: MicroInteractionType;
  title: string;
  instruction: string;
  durationSeconds: number;
}

export interface MoodSession {
  id: string;
  userId: string;
  mood: MoodType;
  energyLevel: EnergyLevel;
  title: string;
  themeColor: string;
  encouragementMessage: string;
  content: MoodSessionContent;
  completed: boolean;
  createdAt: Date;
  completedAt?: Date;
}

// ─── ROOM TYPES ───────────────────────────────────────────────────────────────

export type RoomType =
  | "ai_dj"
  | "vent"
  | "debate"
  | "storytelling"
  | "lofi_chill";

export type RoomEnergyLevel = "low" | "medium" | "high";

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  moodTag: MoodType;
  energyLevel: RoomEnergyLevel;
  aiTopic: string;
  participantCount: number;
  maxParticipants: number;
  isActive: boolean;
  createdAt: Date;
}

export interface RoomParticipant {
  userId: string;
  displayName: string;
  isAnonymous: boolean;
  isSpeaking: boolean;
  isMuted: boolean;
  handRaised: boolean;
  joinedAt: Date;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  displayName: string;
  content: string;
  isAnonymous: boolean;
  reactionEmoji?: string;
  moderationScore?: number;
  flagged: boolean;
  createdAt: Date;
}

// ─── AI TYPES ────────────────────────────────────────────────────────────────

export interface MoodSessionGeneratorInput {
  mood: MoodType;
  energyLevel: EnergyLevel;
  userHistory?: MoodType[];
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
  musicPreferences: MusicPreference[];
}

export interface RoomTopicGeneratorInput {
  roomMood: MoodType;
  roomType: RoomType;
  participantCount: number;
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
}

export interface RoomTopicGeneratorOutput {
  conversationStarter: string;
  followUpPrompts: [string, string, string];
  ambientSuggestion: string;
}

export interface ModerationInput {
  messageText: string;
  userId: string;
  roomId: string;
}

export type ModerationAction = "allow" | "warn" | "mute" | "remove" | "flag";

export interface ModerationOutput {
  riskScore: number; // 0-1
  action: ModerationAction;
  reason?: string;
}

export interface RoomSummaryInput {
  roomId: string;
  messages: ChatMessage[];
  duration: number; // minutes
  mood: MoodType;
  participantCount?: number;
}

export interface RoomSummaryOutput {
  summary: string;
  keyQuotes: string[];
  emotionalTone: string;
  participantCount: number;
}

// ─── ANALYTICS TYPES ─────────────────────────────────────────────────────────

export interface MoodTrendPoint {
  date: string;
  mood: MoodType;
  energyLevel: EnergyLevel;
}

export interface UserAnalytics {
  moodTrend: MoodTrendPoint[];
  mostFrequentMood: MoodType;
  sessionCompletionRate: number;
  totalSessions: number;
  totalRoomsJoined: number;
  currentStreak: number;
  xp: number;
  level: number;
}

// ─── ACHIEVEMENT TYPES ────────────────────────────────────────────────────────

export type AchievementType =
  | "first_session"
  | "session_streak_3"
  | "session_streak_7"
  | "session_streak_30"
  | "first_room"
  | "room_veteran"
  | "mood_explorer"
  | "emotional_resilience"
  | "community_pillar"
  | "vibe_creator";

export interface Achievement {
  id: string;
  type: AchievementType;
  name: string;
  description: string;
  xpReward: number;
  unlockedAt?: Date;
}

// ─── SOCKET EVENT TYPES ───────────────────────────────────────────────────────

export interface ServerToClientEvents {
  "room:message": (message: ChatMessage) => void;
  "room:participant-joined": (participant: RoomParticipant) => void;
  "room:participant-left": (userId: string) => void;
  "room:topic-update": (topic: string) => void;
  "room:ai-message": (message: string) => void;
  "room:reaction": (emoji: string, userId: string) => void;
  "moderation:warning": (reason: string) => void;
}

export interface ClientToServerEvents {
  "room:join": (roomId: string, displayName: string) => void;
  "room:leave": (roomId: string) => void;
  "room:message": (content: string) => void;
  "room:reaction": (emoji: string) => void;
  "room:raise-hand": () => void;
  "room:lower-hand": () => void;
}

import type {
  MoodSessionGeneratorInput,
  RoomTopicGeneratorInput,
  ModerationInput,
  RoomSummaryInput,
} from "@vibeverse/shared-types";

// ─── MOOD SESSION GENERATOR ───────────────────────────────────────────────────

export function buildMoodSessionPrompt(input: MoodSessionGeneratorInput): string {
  const { mood, energyLevel, userHistory, timeOfDay, musicPreferences } = input;
  const historyNote = userHistory?.length
    ? `The user's recent mood history: ${userHistory.slice(-5).join(", ")}.`
    : "";

  return `You are VibeVerse's Mood Engine. Your role is to generate a personalized 10-minute mood session.

CONTEXT:
- Current mood: ${mood}
- Energy level: ${energyLevel}/5
- Time of day: ${timeOfDay}
- Music preferences: ${musicPreferences.join(", ")}
${historyNote}

TASK:
Generate a JSON mood session with this exact structure:
{
  "title": "A creative, evocative session title (max 8 words)",
  "themeColor": "A hex color that matches the emotional tone",
  "encouragementMessage": "A short, genuine 1-2 sentence message (not generic, not toxic positivity)",
  "aiIntro": "A 2-3 sentence intro paragraph that acknowledges the user's exact mood and sets the tone for the session. Be real, not clinical.",
  "microInteraction": {
    "type": "breathing | reflection | challenge | gratitude | affirmation",
    "title": "Short title",
    "instruction": "Clear, specific instruction for the user",
    "durationSeconds": 60-180
  },
  "quoteCard": {
    "quote": "A relevant, non-cliché quote",
    "author": "Real or attributed source",
    "theme": "One word theme"
  }
}

TONE RULES:
- If energy is 1-2: calm, gentle, acknowledging. Don't push positivity.
- If energy is 3: balanced, warm, curious.
- If energy is 4-5: energizing, bold, forward-moving.
- Platform vibe: Hybrid calm + hype. Adapt to mood. Never clinical.
- The user is 16-30 years old. Speak their language.

Return ONLY valid JSON. No markdown. No explanation.`;
}

// ─── ROOM TOPIC GENERATOR ─────────────────────────────────────────────────────

export function buildRoomTopicPrompt(input: RoomTopicGeneratorInput): string {
  const { roomMood, roomType, participantCount, timeOfDay } = input;

  const roomTypeDescriptions: Record<typeof roomType, string> = {
    ai_dj: "music-driven, high-energy, people sharing what they're listening to",
    vent: "safe, anonymous space for people to express frustrations or sadness",
    debate: "structured but casual debate on interesting topics",
    storytelling: "people sharing personal stories and experiences",
    lofi_chill: "low-key, ambient, people co-existing quietly",
  };

  return `You are VibeVerse's AI Host. Generate a conversation topic for a live audio room.

ROOM CONTEXT:
- Mood tag: ${roomMood}
- Room type: ${roomType} (${roomTypeDescriptions[roomType]})
- Current participants: ${participantCount}
- Time of day: ${timeOfDay}

TASK:
Generate a JSON response:
{
  "conversationStarter": "An engaging opening question or statement (1-2 sentences). Make it specific to the mood and room type. Not generic.",
  "followUpPrompts": [
    "Follow-up prompt 1",
    "Follow-up prompt 2",
    "Follow-up prompt 3"
  ],
  "ambientSuggestion": "A one-line ambient background music or atmosphere suggestion"
}

RULES:
- For vent rooms: be compassionate, non-judgmental, invite sharing safely.
- For debate rooms: be provocative but fair, two-sided.
- For ai_dj rooms: music-focused, fun, light.
- For storytelling: nostalgic, specific, human.
- For lofi_chill: minimal, don't demand engagement.
- Match energy to ${roomMood} mood.

Return ONLY valid JSON. No markdown.`;
}

// ─── MODERATION PROMPT ───────────────────────────────────────────────────────

export function buildModerationPrompt(input: ModerationInput): string {
  return `You are VibeVerse's content moderation system. Analyze the following message for safety.

MESSAGE: "${input.messageText}"

TASK:
Return a JSON response:
{
  "riskScore": 0.0 to 1.0,
  "action": "allow | warn | mute | remove | flag",
  "reason": "brief reason if action is not allow, else null"
}

SCORING GUIDE:
- 0.0-0.2: Safe, allow
- 0.2-0.4: Borderline, warn
- 0.4-0.6: Problematic, mute
- 0.6-0.8: Harmful, remove
- 0.8-1.0: Severe, flag to admin

CHECK FOR:
- Hate speech, slurs, discrimination
- Harassment, threats, personal attacks
- Explicit sexual content
- Spam, scam links
- Self-harm encouragement (flag immediately, score 0.9+)
- Doxxing attempts

NOTE: This is an emotional support platform. Be sensitive — venting about sadness is NOT harmful.

Return ONLY valid JSON. No markdown.`;
}

// ─── ROOM SUMMARY PROMPT ─────────────────────────────────────────────────────

export function buildRoomSummaryPrompt(input: RoomSummaryInput): string {
  const messageSnippets = input.messages
    .filter((m) => !m.flagged)
    .slice(-50)
    .map((m) => `[${m.displayName}]: ${m.content}`)
    .join("\n");

  return `You are VibeVerse's Summary Engine. Summarize what happened in a live audio room.

ROOM INFO:
- Mood: ${input.mood}
- Duration: ${input.duration} minutes
- Participants: ${input.participantCount}

CHAT EXCERPT (last 50 messages):
${messageSnippets}

TASK:
Return a JSON response:
{
  "summary": "2-3 sentence room summary. What was the vibe? What did people talk about? Keep it warm and human.",
  "keyQuotes": ["Notable quote 1", "Notable quote 2", "Notable quote 3"],
  "emotionalTone": "One word or short phrase describing the overall emotional tone"
}

Return ONLY valid JSON. No markdown.`;
}

// ─── SILENCE BREAKER PROMPT ───────────────────────────────────────────────────

export function buildSilenceBreakerPrompt(mood: string, roomType: string): string {
  return `VibeVerse AI Host: The room has been silent for 90 seconds. 
Room mood: ${mood}. Room type: ${roomType}.
Generate a single short message (max 20 words) to gently re-engage participants.
Be natural, not robotic. Match the room's energy.
Return ONLY the message text, no JSON, no quotes.`;
}

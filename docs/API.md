# VibeVerse API Reference

Base URL (local): `http://localhost:4000`

## Health

- `GET /health`
  - Response: `{ status: "ok", timestamp: string }`

## Rooms

- `GET /api/rooms`
  - Query: `mood?`
  - Returns active rooms.

- `GET /api/rooms/:id`
  - Returns one room with participant count.

- `POST /api/rooms`
  - Body:
    - `name: string`
    - `type: "ai_dj" | "vent" | "debate" | "storytelling" | "lofi_chill"`
    - `moodTag: MoodType`
    - `energyLevel?: "low" | "medium" | "high"`
    - `maxParticipants?: number`
    - `isPrivate?: boolean`
    - `creatorId?: string`
  - Returns created room.

- `POST /api/rooms/:id/join`
  - Body:
    - `userId: string`
    - `displayName: string`
    - `canSpeak?: boolean`
  - Returns LiveKit token and room.

- `DELETE /api/rooms/:id/leave`
  - Body: `{ userId: string }`
  - Marks participant as left.

## Sessions

- `POST /api/sessions`
  - Body:
    - `userId: string`
    - `mood: MoodType`
    - `energyLevel: 1 | 2 | 3 | 4 | 5`
    - `musicPreferences?: string[]`
  - Generates and stores a mood session.

- `GET /api/sessions/user/:userId`
  - Returns recent sessions.

- `PATCH /api/sessions/:id/complete`
  - Marks session complete and grants XP.

## Users

- `GET /api/users/me` (auth required)
  - Returns user, profile, achievements.

- `PATCH /api/users/me` (auth required)
  - Body:
    - `username?: string`
    - `bio?: string`

- `POST /api/users/onboarding` (auth required)
  - Body:
    - `initialMood: MoodType`
    - `energyLevel: 1..5`
    - `personalityType?: string`
    - `musicGenres?: string[]`
    - `copingStrategies?: string[]`

- `GET /api/users/:id`
  - Public profile fields.

## Analytics

- `GET /api/analytics/user/:userId`
  - Returns mood trend, completion rate, profile stats.

- `GET /api/analytics/global`
  - Returns platform-level stats.

## Moderation

- `POST /api/moderation/check`
  - Body:
    - `messageText: string` (max 2000)
    - `userId: string`
    - `roomId: string`
  - Checks content risk and moderation action.

## LiveKit

- `POST /api/livekit/token`
  - Body:
    - `roomName: string`
    - `participantName: string`
    - `canPublish?: boolean`
  - Generates a LiveKit access token.

## Media (Phase 5)

- `GET /api/media/spotify?mood=<MoodType>&energy=<1..5>`
  - Returns:
    - `tracks: SpotifyTrack[]`
    - `source: "spotify" | "fallback"`
    - `mood`
    - `energy`

- `GET /api/media/youtube?mood=<MoodType>`
  - Returns:
    - `videos: YouTubeVideo[]`
    - `source: "youtube" | "fallback"`
    - `mood`

## Errors

- Validation errors return `400` with:
  - `error: "Invalid parameters"` (route-dependent)
  - `details` when available
- Unhandled errors return `500` via global error handler.

## MoodType

`tired`, `angry`, `motivated`, `heartbroken`, `bored`, `lonely`, `happy`, `anxious`, `calm`, `excited`

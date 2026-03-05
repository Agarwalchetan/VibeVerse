# VibeVerse — Testing Guide

> Comprehensive documentation for the test suite: structure, conventions, running tests, and per-file test case inventory.

---

## Table of Contents

1. [Overview](#overview)
2. [Running Tests](#running-tests)
3. [Configuration](#configuration)
4. [Test Projects](#test-projects)
   - [packages](#packages-tests)
   - [server](#server-tests)
   - [web](#web-tests)
   - [integration](#integration-tests)
5. [Mock Strategy](#mock-strategy)
6. [Known Gotchas](#known-gotchas)

---

## Overview

- **376 tests** across **23 test files** in **4 Jest projects**
- All external I/O (database, AI, LiveKit, fetch) is mocked — tests run fully offline
- TypeScript throughout (`ts-jest` transformer, `tests/tsconfig.json`)
- Integration tests use a real Express app in-process driven by `supertest`
- No `ts-node` required at the root — `jest.config.js` is plain CommonJS

---

## Running Tests

```bash
# All 4 projects
npm test

# Individual projects
npm run test:packages
npm run test:server
npm run test:web
npm run test:integration

# Watch mode
npm run test:watch

# Coverage report (lcov + text)
npm run test:coverage

# Single file (use npx jest directly)
npx jest --testPathPatterns="analytics.integration" --forceExit
```

The `--forceExit` flag is recommended when running integration tests locally because the 90-second
silence timer in `handlers.ts` keeps the Node process alive after the suite finishes.

---

## Configuration

### `jest.config.js` (root)

CommonJS file defining 4 projects:

| Project key | `testMatch` | `testEnvironment` | `testTimeout` |
|-------------|-------------|-------------------|---------------|
| `packages` | `tests/packages/**/*.test.ts` | node | 5000 |
| `server` | `tests/server/**/*.test.ts` | node | 5000 |
| `web` | `tests/web/**/*.test.ts` | jsdom | 5000 |
| `integration` | `tests/integration/**/*.test.ts` | node | 30000 |

All projects share:
- `transform: { "^.+\\.tsx?$": "ts-jest" }`
- `moduleNameMapper` for `@vibeverse/shared-types`, `@vibeverse/ui`, `@vibeverse/ai-prompts`, `@/` (web alias)

### `tests/tsconfig.json`

```json
{
  "compilerOptions": {
    "module": "CommonJS",
    "moduleResolution": "Node",
    "strict": true,
    "esModuleInterop": true,
    "paths": {
      "@vibeverse/shared-types": ["../packages/shared-types/src/index.ts"],
      "@vibeverse/ui": ["../packages/ui/src/index.ts"],
      "@vibeverse/ai-prompts": ["../packages/ai-prompts/src/index.ts"],
      "@/*": ["../apps/web/src/*"]
    }
  }
}
```

---

## Test Projects

### Packages Tests

**`tests/packages/shared-types.test.ts`**

Tests that all exported types and enums from `@vibeverse/shared-types` are correct at runtime via value-level checks (discriminated union members, required fields, optional fields).

| # | Test case |
|---|-----------|
| 1 | `MoodType` union includes all 10 moods |
| 2 | `EnergyLevel` union covers 1–5 |
| 3 | `RoomType` union includes all 5 types |
| 4 | `ModerationAction` union includes all 5 actions |
| 5 | `UserProfile` shape matches expected interface |
| 6 | `Room` shape includes `participantCount` and `maxParticipants` |
| 7 | `ChatMessage` shape includes `flagged: boolean` |
| 8 | `OnboardingData` shape includes `helpStrategies: string[]` |
| 9 | `RoomSummaryInput` accepts optional `participantCount` |
| 10 | `RoomSummaryOutput` includes `participantCount: number` |

---

**`tests/packages/mood-colors.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `MOOD_COLORS` has exactly 10 keys |
| 2 | Every mood has all 7 required color tokens (`primary`, `secondary`, `accent`, `bg`, `text`, `glow`, `gradient`) |
| 3 | `primary` values are non-empty strings |
| 4 | `gradient` values contain `135deg` |
| 5 | `glow` values are rgba strings |

---

**`tests/packages/mood-labels.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `MOOD_LABELS` has exactly 10 entries |
| 2 | Every mood label includes an emoji and a display string |
| 3 | `ROOM_TYPE_LABELS` has exactly 5 entries |
| 4 | Every room type label is a non-empty string |
| 5 | Specific mood labels match expected display text (e.g., `happy` → "Happy") |

---

**`tests/packages/ai-prompts.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `buildMoodSessionPrompt` returns a non-empty string |
| 2 | `buildMoodSessionPrompt` output includes the mood name |
| 3 | `buildMoodSessionPrompt` output includes the energy level |
| 4 | `buildRoomTopicPrompt` returns a non-empty string |
| 5 | `buildRoomTopicPrompt` output references room type |
| 6 | `buildRoomTopicPrompt` output references participant count |
| 7 | `buildModerationPrompt` returns a non-empty string |
| 8 | `buildModerationPrompt` output includes the message text |
| 9 | `buildRoomSummaryPrompt` returns a non-empty string |
| 10 | `buildRoomSummaryPrompt` handles optional `participantCount` |
| 11 | `buildSilenceBreakerPrompt` returns a non-empty string |
| 12 | `buildSilenceBreakerPrompt` references mood and room type |

---

### Server Tests

**`tests/server/middleware/auth.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `requireAuth` — valid JWT passes, attaches `userId` to req |
| 2 | `requireAuth` — expired JWT returns 401 |
| 3 | `requireAuth` — malformed token returns 401 |
| 4 | `requireAuth` — missing Authorization header returns 401 |
| 5 | `requireAuth` — wrong JWT secret returns 401 |
| 6 | `optionalAuth` — valid JWT attaches `userId` and calls `next()` |
| 7 | `optionalAuth` — missing token calls `next()` without setting userId |
| 8 | `optionalAuth` — invalid token calls `next()` without setting userId |

---

**`tests/server/middleware/error-handler.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `AppError` constructor sets `statusCode` and `isOperational: true` |
| 2 | `AppError` is an instance of `Error` |
| 3 | `errorHandler` — `AppError` returns correct status code and error message |
| 4 | `errorHandler` — `ZodError` returns 400 with `details` array |
| 5 | `errorHandler` — generic `Error` returns 500 with "Internal server error" |

---

**`tests/server/middleware/socket-rate-limit.test.ts`**

Uses `jest.useFakeTimers()`.

| # | Test case |
|---|-----------|
| 1 | First N messages within limit are allowed |
| 2 | Message N+1 within the window is blocked (returns `false`) |
| 3 | After the time window expires, count resets and messages are allowed again |
| 4 | Different socket IDs have independent rate limit buckets |
| 5 | Different event types (`message` vs `reaction`) have independent buckets |

---

**`tests/server/services/ai.service.test.ts`**

Mocks `../../apps/server/src/lib/ai-client` to inject controlled JSON responses.

| # | Test case |
|---|-----------|
| 1 | `generateMoodSession` — returns parsed `MoodSessionContent` object |
| 2 | `generateMoodSession` — calls AI with correct prompt |
| 3 | `generateRoomTopic` — returns parsed `RoomTopicGeneratorOutput` |
| 4 | `generateRoomTopic` — calls AI with correct prompt |
| 5 | `checkModeration` — returns `ModerationOutput` with riskScore and action |
| 6 | `checkModeration` — defaults to `"allow"` on AI error |
| 7 | `generateRoomSummary` — returns parsed `RoomSummaryOutput` |
| 8 | `generateSilenceBreaker` — returns a plain text string |
| 9 | `generateSilenceBreaker` — falls back to default string on AI error |

---

**`tests/server/routes/rooms.test.ts`**

Prisma mocked at `../../apps/server/src/lib/prisma`. Express app assembled in-process.

| # | Test case |
|---|-----------|
| 1 | `GET /api/rooms` — returns 200 with array of rooms |
| 2 | `GET /api/rooms?mood=calm` — filters by mood |
| 3 | `GET /api/rooms/:id` — returns 200 with single room |
| 4 | `GET /api/rooms/:id` — returns 404 when room not found |
| 5 | `POST /api/rooms` — creates room, returns 201 |
| 6 | `POST /api/rooms` — returns 400 for missing required fields |
| 7 | `POST /api/rooms` — returns 400 for invalid room type |
| 8 | `POST /api/rooms` — returns 400 for invalid moodTag |
| 9 | `POST /api/rooms` — returns 400 when name is too short |
| 10 | `POST /api/rooms` — returns 400 for missing userId |
| 11 | `POST /api/rooms/:id/join` — returns LiveKit token and room |
| 12 | `POST /api/rooms/:id/join` — returns 404 for unknown room |
| 13 | `POST /api/rooms/:id/join` — returns 400 when room is full |
| 14 | `POST /api/rooms/:id/join` — returns 400 when room is inactive |
| 15 | `DELETE /api/rooms/:id/leave` — returns 200 |
| 16 | `GET /api/rooms` — returns 500 on Prisma error |
| 17 | `GET /api/rooms/:id` — returns 500 on Prisma error |

---

**`tests/server/routes/sessions.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `POST /api/sessions` — creates session, returns 201 |
| 2 | `POST /api/sessions` — returns 400 for missing mood |
| 3 | `POST /api/sessions` — returns 400 for invalid mood |
| 4 | `POST /api/sessions` — returns 400 for invalid energyLevel |
| 5 | `POST /api/sessions` — falls back to mock content on AI error |
| 6 | `GET /api/sessions/user/:userId` — returns session array |
| 7 | `GET /api/sessions/user/:userId` — returns empty array when no sessions |
| 8 | `PATCH /api/sessions/:id/complete` — marks complete, grants XP, returns 200 |
| 9 | `PATCH /api/sessions/:id/complete` — returns 404 for unknown session |
| 10 | `POST /api/sessions` — returns 500 on Prisma error |

---

**`tests/server/routes/analytics.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `GET /api/analytics/user/:userId` — returns 200 with full analytics payload |
| 2 | `GET /api/analytics/user/:userId` — `sessionCompletionRate` calculated as percentage |
| 3 | `GET /api/analytics/user/:userId` — returns 0 completion rate when no sessions |
| 4 | `GET /api/analytics/user/:userId` — returns zero-state when profile is null |
| 5 | `GET /api/analytics/user/:userId` — returns 500 on Prisma error |
| 6 | `GET /api/analytics/global` — returns 200 with `totalUsers`, `activeRooms`, `topMoodsToday` |
| 7 | `GET /api/analytics/global` — returns 500 on Prisma error |

---

**`tests/server/routes/users.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `GET /api/users/me` — returns 200 with user + profile + achievements |
| 2 | `GET /api/users/me` — returns 401 without auth token |
| 3 | `GET /api/users/me` — returns 404 when user not found |
| 4 | `PATCH /api/users/me` — updates username and bio, returns 200 |
| 5 | `PATCH /api/users/me` — returns 400 for username too short |
| 6 | `PATCH /api/users/me` — returns 400 for username too long |
| 7 | `PATCH /api/users/me` — returns 409 when username already taken |
| 8 | `PATCH /api/users/me` — returns 401 without auth token |
| 9 | `POST /api/users/onboarding` — saves preferences, returns 200 |
| 10 | `POST /api/users/onboarding` — returns 400 for missing required fields |
| 11 | `POST /api/users/onboarding` — returns 401 without auth token |
| 12 | `GET /api/users/:id` — returns 200 with public profile fields |
| 13 | `GET /api/users/:id` — returns 404 when user not found |

---

**`tests/server/routes/moderation.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `POST /api/moderation/check` — returns 200 with `riskScore` and `action` |
| 2 | `POST /api/moderation/check` — returns 400 for missing `messageText` |
| 3 | `POST /api/moderation/check` — returns 400 for missing `userId` |
| 4 | `POST /api/moderation/check` — returns 400 for missing `roomId` |
| 5 | `POST /api/moderation/check` — AI error defaults to `"allow"` action |

---

**`tests/server/routes/livekit.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `POST /api/livekit/token` — returns 200 with JWT token string |
| 2 | `POST /api/livekit/token` — returns 400 for missing `roomName` |
| 3 | `POST /api/livekit/token` — returns 400 for missing `participantName` |
| 4 | `POST /api/livekit/token` — returns 500 when LiveKit credentials not configured |

---

**`tests/server/socket/handlers.test.ts`**

Uses a custom mock that simulates the Socket.io `Server` and `Socket` interfaces.

| # | Test case |
|---|-----------|
| 1 | `room:join` — socket joins the room, broadcasts `room:participant-joined` |
| 2 | `room:join` — sets `socket.data.roomId` and `displayName` |
| 3 | `room:leave` — socket leaves room, broadcasts `room:participant-left` |
| 4 | `room:message` — broadcasts message to room after moderation passes |
| 5 | `room:message` — emits `moderation:warning` when action is `"remove"` |
| 6 | `room:message` — emits `moderation:warning` and sets `mutedUntil` when action is `"mute"` |
| 7 | `room:message` — emits `moderation:warning` but still broadcasts when action is `"warn"` |
| 8 | `room:message` — blocks message when rate limit exceeded |
| 9 | `room:message` — message object has `flagged: false` |
| 10 | `room:reaction` — broadcasts `room:reaction` to room |
| 11 | `room:reaction` — blocks when rate limit exceeded |
| 12 | `room:raise-hand` — broadcasts participant update with `handRaised: true` |
| 13 | `disconnect` — broadcasts `room:participant-left` to room |

---

### Web Tests

**`tests/web/stores/mood-store.test.ts`**

| # | Test case |
|---|-----------|
| 1 | Initial state has `mood: null`, `energyLevel: null` |
| 2 | `setMood` updates mood correctly |
| 3 | `setEnergyLevel` updates energy level correctly |
| 4 | `setMoodData` sets both mood and energy at once |
| 5 | `clearMood` resets mood and energy to null |

---

**`tests/web/stores/user-store.test.ts`**

| # | Test case |
|---|-----------|
| 1 | Initial state is empty / null |
| 2 | `setUser` populates the user object |
| 3 | `setProfile` populates the profile object |
| 4 | `setOnboarding` saves onboarding data |
| 5 | `clearUser` resets all state to initial values |
| 6 | `updateXP` adds XP correctly |

---

**`tests/web/stores/room-store.test.ts`**

| # | Test case |
|---|-----------|
| 1 | Initial state has empty messages, participants, and disconnected |
| 2 | `setRoom` sets the current room |
| 3 | `addParticipant` appends a participant |
| 4 | `removeParticipant` removes by userId |
| 5 | `addMessage` appends a message |
| 6 | `addMessage` — **200-message cap**: adding the 201st message evicts the oldest |
| 7 | `addMessage` — exactly 200 messages are kept after cap |
| 8 | `setConnected` updates `isConnected` |
| 9 | `setMuted` updates `isMuted` |
| 10 | `setHandRaised` updates `handRaised` |
| 11 | `clearRoom` resets all state |

---

**`tests/web/lib/api-client.test.ts`**

Mocks `global.fetch`. Tests each function in `api-client.ts`.

| # | Test case |
|---|-----------|
| 1 | `getSessions` — calls correct endpoint, returns data |
| 2 | `createSession` — POSTs correct body, returns session |
| 3 | `completeSession` — PATCHes correct endpoint |
| 4 | `getRooms` — calls `/api/rooms` |
| 5 | `getRooms` with mood filter — appends `?mood=` query param |
| 6 | `getRoom` — calls `/api/rooms/:id` |
| 7 | `createRoom` — POSTs room data |
| 8 | `joinRoom` — POSTs to `/api/rooms/:id/join` |
| 9 | `getUserAnalytics` — calls `/api/analytics/user/:id` |
| 10 | `getGlobalAnalytics` — calls `/api/analytics/global` |
| 11 | Network error — rejects with thrown error |

---

**`tests/web/auth/nextauth.test.ts`**

Mocks Prisma. Tests `authOptions` from `apps/web/src/app/api/auth/[...nextauth]/route.ts`.

| # | Test case |
|---|-----------|
| 1 | `providers` array contains Google and Discord |
| 2 | `adapter` is `PrismaAdapter` |
| 3 | `session.strategy` is `"jwt"` |
| 4 | `jwt` callback — injects `userId` from `token.sub` |
| 5 | `session` callback — forwards `userId` from token to session |
| 6 | `signIn` callback — creates `Profile` row on first sign-in |
| 7 | `signIn` callback — handles unique constraint error gracefully (profile already exists) |
| 8 | `signIn` callback — generates safe username from email when name unavailable |
| 9 | `signIn` callback — does not throw on unexpected Prisma error (returns `true`) |

---

### Integration Tests

All integration tests build a minimal Express app in-process and use `supertest` for HTTP. Prisma and the AI service are fully mocked via `jest.mock()`.

---

**`tests/integration/rooms.integration.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `GET /api/rooms` — returns 200 with array |
| 2 | `GET /api/rooms?mood=calm` — filters by mood tag |
| 3 | `GET /api/rooms/:id` — returns single room |
| 4 | `GET /api/rooms/:id` — returns 404 for unknown room |
| 5 | `POST /api/rooms` — creates room with valid payload, returns 201 |
| 6 | `POST /api/rooms` — **400** for missing required fields |
| 7 | `POST /api/rooms` — **400** for invalid `type` enum value |
| 8 | `POST /api/rooms` — **400** for invalid `moodTag` enum value |
| 9 | `POST /api/rooms` — **400** when `name` is too short |
| 10 | `POST /api/rooms` — **400** for missing `userId` |
| 11 | `POST /api/rooms` — falls back to generic AI topic on AI service error |
| 12 | `POST /api/rooms/:id/join` — returns LiveKit token |
| 13 | `POST /api/rooms/:id/join` — returns 404 for unknown room |
| 14 | `POST /api/rooms/:id/join` — returns 400 when room is at capacity |
| 15 | `POST /api/rooms/:id/join` — returns 400 when room is inactive |
| 16 | `GET /api/rooms` — returns 500 on Prisma error |
| 17 | `GET /api/rooms/:id` — returns 500 on Prisma error |

---

**`tests/integration/sessions.integration.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `POST /api/sessions` — returns 201 with session content |
| 2 | `POST /api/sessions` — **400** for missing `mood` |
| 3 | `POST /api/sessions` — **400** for invalid `mood` value |
| 4 | `POST /api/sessions` — **400** for invalid `energyLevel` |
| 5 | `POST /api/sessions` — falls back to mock content on AI error |
| 6 | `POST /api/sessions` — logs to `MoodHistory` when `userId` provided |
| 7 | `POST /api/sessions` — skips `MoodHistory` log when no `userId` |
| 8 | `GET /api/sessions/user/:userId` — returns array of sessions |
| 9 | `GET /api/sessions/user/:userId` — returns empty array when none |
| 10 | `PATCH /api/sessions/:id/complete` — marks complete and grants XP |
| 11 | `PATCH /api/sessions/:id/complete` — returns 404 for unknown session |
| 12 | `POST /api/sessions` — returns 500 on Prisma error |
| 13 | `PATCH /api/sessions/:id/complete` — returns 500 on Prisma error |

---

**`tests/integration/analytics.integration.test.ts`**

| # | Test case |
|---|-----------|
| 1 | `GET /api/analytics/user/:userId` — returns 200 with full payload |
| 2 | `GET /api/analytics/user/:userId` — `moodTrend` maps to `{ date, mood, energyLevel }` |
| 3 | `GET /api/analytics/user/:userId` — identifies most frequent mood |
| 4 | `GET /api/analytics/user/:userId` — `sessionCompletionRate` is percentage (4/5 = 80) |
| 5 | `GET /api/analytics/user/:userId` — `totalSessions` = 5 |
| 6 | `GET /api/analytics/user/:userId` — `totalRoomsJoined` = 7 |
| 7 | `GET /api/analytics/user/:userId` — returns `xp`, `level`, `currentStreak` from profile |
| 8 | `GET /api/analytics/user/:userId` — returns zero-state defaults when profile is null |
| 9 | `GET /api/analytics/user/:userId` — **`sessionCompletionRate = 0`** when totalSessions = 0 |
| 10 | `GET /api/analytics/user/:userId` — defaults `mostFrequentMood` to `"calm"` when no history |
| 11 | `GET /api/analytics/user/:userId` — returns empty `moodTrend` when no history |
| 12 | `GET /api/analytics/user/:userId` — returns 500 on Prisma error |
| 13 | `GET /api/analytics/user/:userId` — queries moodHistory for correct `userId` |
| 14 | `GET /api/analytics/global` — returns 200 with `totalUsers`, `activeRooms`, `topMoodsToday` |
| 15 | `GET /api/analytics/global` — returns correct user and room counts |
| 16 | `GET /api/analytics/global` — `topMoodsToday` contains groupBy results |
| 17 | `GET /api/analytics/global` — queries only active rooms |
| 18 | `GET /api/analytics/global` — queries moodHistory grouped by mood with 24h window |
| 19 | `GET /api/analytics/global` — returns 500 on Prisma error |

---

## Mock Strategy

### Prisma

All Prisma calls are mocked at the module level using `jest.mock`:

```ts
jest.mock("../../apps/server/src/lib/prisma", () => ({
  prisma: {
    room: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    // ...
  },
}));
```

Each test or `beforeEach` sets the return values via `mockResolvedValue` or `mockResolvedValueOnce`.

### AI Client

```ts
jest.mock("../../apps/server/src/lib/ai-client", () => ({
  callAI: jest.fn(),
}));
```

JSON responses are mocked to return valid parsed objects. Error paths use `mockRejectedValue`.

### Fetch (web tests)

```ts
global.fetch = jest.fn().mockResolvedValue({
  ok: true,
  json: async () => mockData,
});
```

### NextAuth / Prisma (web auth tests)

The Prisma client used by the NextAuth `signIn` callback is mocked to control `profile.create` and `profile.findUnique` responses.

---

## Known Gotchas

### `mockResolvedValueOnce` queue contamination

When a `beforeEach` queues values using `mockResolvedValueOnce`, those values accumulate in the queue. `jest.clearAllMocks()` resets call history but **does not drain the queue**.

**Pattern to use** when a specific test needs to override the queue:

```ts
it("zero-state test", async () => {
  mockSomeFn.mockReset();             // drain the queue
  mockSomeFn
    .mockResolvedValueOnce(0)
    .mockResolvedValueOnce(0);
  // ...
});
```

### Force exit warning

The test runner prints:

```
A worker process has failed to exit gracefully and has been force exited.
```

This is caused by the 90-second silence timer in `apps/server/src/socket/handlers.ts`. The timer is created with `setTimeout` but never `.unref()`'d, so it keeps the Node event loop open after all tests complete. It is **non-blocking** and does not cause test failures. Use `--forceExit` when running locally.

### `testPathPattern` deprecation

In Jest 30+, `--testPathPattern` is replaced by `--testPathPatterns`. Use:

```bash
npx jest --testPathPatterns="your-pattern" --forceExit
```

---

*Last updated: 2026-03-06*
*Version: 0.4.2 — 376 tests, 23 files, 4 projects (no test changes since v0.4.1)*

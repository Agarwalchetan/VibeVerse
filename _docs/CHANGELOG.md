# VibeVerse — Changelog

All notable changes will be documented here.
Format: `[Version] - Date - Description`

---

## [0.1.0] — 2026-03-04

### Initial Build

**Monorepo Setup**
- Initialized Turborepo monorepo
- `apps/web` — Next.js 14 App Router
- `apps/server` — Node.js Express + Socket.io
- `packages/shared-types` — all TypeScript types
- `packages/ui` — mood color system, labels
- `packages/ai-prompts` — all 5 prompt builders
- Root `turbo.json`, `package.json`, `tsconfig.base.json`

**Database**
- Full Prisma schema with 14 models
- PostgreSQL with all enums and relations
- NextAuth-compatible User/Account/Session tables

**Frontend**
- Landing page with ambient orbs and mood pills
- 5-step onboarding flow (mood, energy, personality, music, strategies)
- Dashboard with mood selector and live rooms preview
- 5-phase mood session player (Intro → Music → Interaction → Quote → Outro)
  - Breathing exercises (4-7-8 technique)
  - Reflection and challenge interactions
  - Quote cards
- Live Rooms browser with mood + type filters
- Individual room page with:
  - Real-time chat (Socket.io)
  - Emoji reactions with floating animations
  - Raise hand mechanic
  - AI topic display + follow-up prompts
  - Moderation warning system
- Mood Analytics dashboard with:
  - Energy trend line chart (Recharts)
  - Mood frequency bar chart
  - XP + level progress
  - Achievement grid

**Backend**
- Express server with CORS, Helmet, Morgan, rate limiting
- Socket.io with full room lifecycle (join, leave, message, reaction, hand raise)
- 90-second silence detection with AI silence breaker
- Per-socket message rate limiting (5/5s)
- REST routes: rooms, sessions, moderation, analytics, livekit
- AI service layer (mood session, room topic, moderation, summary, silence breaker)
- LiveKit token generation
- OpenAI helper with JSON + text modes

**Mood-Adaptive Design**
- CSS custom properties per mood (10 moods)
- `data-mood` attribute on `<html>` drives entire theme
- Zustand `MoodThemeProvider` applies mood in real-time
- Tailwind extended with vibe tokens and animations

**Documentation**
- `_docs/ARCHITECTURE.md` — complete system architecture
- `_docs/CHANGELOG.md` — this file
- `.env.example` — all required environment variables

---

## [0.2.0] — 2026-03-04

### Authentication, API Integration & User Layer

**Authentication (NextAuth)**
- `apps/web/src/app/api/auth/[...nextauth]/route.ts` — NextAuth handler with Google + Discord OAuth
- `PrismaAdapter` integration — sessions and accounts stored in PostgreSQL
- JWT strategy with `userId` forwarded into session
- Auto-creates `Profile` row on first sign-in
- Custom sign-in page (`/auth/signin`) with Google + Discord buttons and loading states
- Custom error page (`/auth/error`) with descriptive error messages
- `next-auth.d.ts` type augmentation — `session.user.id` fully typed
- `@auth/prisma-adapter` added to web dependencies

**Server Auth Middleware**
- `apps/server/src/middleware/auth.ts` — `requireAuth` and `optionalAuth` Express middleware
- Verifies NextAuth JWT using `NEXTAUTH_SECRET` via `jsonwebtoken`
- Attaches `userId` to `AuthRequest` type
- `jsonwebtoken` + `@types/jsonwebtoken` added to server dependencies

**User Routes**
- `apps/server/src/routes/users.ts` — `/api/users` router registered in server
- `GET /api/users/me` — returns authenticated user + profile + achievements
- `PATCH /api/users/me` — update display name, username (uniqueness enforced), bio, avatar
- `POST /api/users/onboarding` — saves onboarding preferences, marks `onboardingComplete`, logs initial mood
- `GET /api/users/:id` — public profile view (limited fields)

**Frontend API Integration**
- `apps/web/src/lib/prisma.ts` — Prisma singleton for the web app (used by NextAuth adapter)
- `apps/web/src/lib/api-client.ts` — typed fetch client for all server endpoints (sessions, rooms, users, analytics)
- `dashboard/page.tsx` — live rooms fetched from `GET /api/rooms` with skeleton loading + fallback
- `mood/page.tsx` — session generated via `POST /api/sessions` when user is authenticated; local mock fallback otherwise; `PATCH /api/sessions/:id/complete` on finish
- `rooms/page.tsx` — rooms fetched from `GET /api/rooms?mood=X` with mood-filter-triggered refetch; fallback data when API unavailable

**Environment**
- `.env.example` updated with `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `NEXT_PUBLIC_API_URL`

---

## [0.2.1] — 2026-03-04

### Prisma CLI Environment Fix

**Problem solved:** `prisma migrate dev` / `prisma generate` / `prisma db push` would fail with
`Error: Environment variable not found: DATABASE_URL` because the Prisma CLI is a standalone
process that only reads `.env` from its own working directory (`apps/web/`), bypassing the
root `.env` loading done in `next.config.js`.

**Fix — `dotenv-cli` wrapper for all Prisma scripts**
- Added `dotenv-cli@^7.4.2` as a dev dependency in `apps/web/package.json`
- All four `db:*` scripts now prefix with `dotenv -e ../../.env --`:
  - `db:generate` → `dotenv -e ../../.env -- prisma generate`
  - `db:migrate`  → `dotenv -e ../../.env -- prisma migrate dev`
  - `db:push`     → `dotenv -e ../../.env -- prisma db push`
  - `db:studio`   → `dotenv -e ../../.env -- prisma studio`
- Root `.env` is now correctly injected for all Prisma CLI operations
- No per-app `.env` file is needed anywhere in the monorepo

**Documentation updates**
- `QuickStart.md` v0.3.0:
  - Section 5 rewritten to use `npm run db:*` scripts with `--workspace=apps/web`
  - Section 7 updated with workspace-aware and `cd`-based `db:*` commands
  - Quick Reference Card updated — no more `cd apps/web && npx prisma ...`
  - Common Issues: replaced `npx prisma generate` with `npm run db:generate`, added new
    `DATABASE_URL not found` entry explaining the fix
  - Next Steps checklist updated

---

## [0.3.0] — 2026-03-06

### Phase 3 — Auth Hardening, Real Data Wiring & User Layer

#### Auth Fixes (all root causes resolved)

- **`apps/web/next.config.js`** — added all auth-critical env vars to the `env:` block so
  Next.js API routes can read them from the root `.env`:
  `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DATABASE_URL`, `DIRECT_URL`
- **`apps/web/src/app/api/auth/[...nextauth]/route.ts`** — removed non-existent
  `displayName` and `avatarUrl` fields from the `Profile.create()` call in the `signIn`
  callback; these fields do not exist in the Prisma `Profile` model and caused every
  sign-in to crash at the database layer
- **`apps/web/src/app/auth/signin/page.tsx`** — wrapped `useSearchParams()` in a
  `<Suspense>` boundary (required by Next.js 14 App Router)
- **`apps/web/src/app/auth/error/page.tsx`** — same `<Suspense>` fix
- **`apps/web/src/lib/prisma.ts`** — reduced Prisma log level from
  `["query","error","warn"]` to `["error"]` in development (was flooding terminal
  and making server appear to hang)

#### Server Stability Fixes

- **`apps/server/src/index.ts`** — added `httpServer.on("error", ...)` handler for
  `EADDRINUSE`; previously an unhandled error event would crash the process silently
- **`apps/server/src/lib/ai-client.ts`** — new multi-provider AI client with lazy
  initialization (no `new OpenAI()` at module load time); controlled by `AI_PROVIDER`
  env var (`openai` | `groq` | `gemini`)
- **`apps/server/src/lib/openai.ts`** — re-exports from `ai-client.ts`
- **`apps/server/src/services/ai.service.ts`** — early-return narrowed with `as const`
  to fix LSP false positive on `ModerationAction` union
- **`apps/server/tsconfig.json`** — resolved `module: NodeNext` vs `module: CommonJS`
  conflict between base config and server override
- **`apps/server/package.json`** — `tsx watch` `--ignore` flags added for
  `node_modules`, `dist`, and packages to eliminate slow recompile

#### Server Route Bug Fixes

- **`apps/server/src/routes/analytics.ts`**
  - Removed invalid `_sum: { completed: false }` aggregate field (not in
    `MoodSessionSumAggregateInputType`); replaced with two separate `prisma.moodSession.count()`
    calls for total and completed
  - Removed unused `AppError` import
  - Removed unused `sessionStats` variable from `Promise.all`
- **`apps/server/src/routes/sessions.ts`** — removed unused `AppError` import
- **`apps/server/src/routes/users.ts`**
  - Removed non-existent `displayName` and `avatarUrl` from `updateProfileSchema`
    (fields do not exist in `Profile` model)
  - Removed non-existent `displayName`, `avatarUrl`, `streakDays` from the public
    profile `select` in `GET /api/users/:id`
  - Removed non-existent `onboardingComplete` and `copingStrategies` from the
    onboarding profile `update`; `musicPreferences` update fixed to use Prisma's
    `{ set: [...] }` syntax for scalar lists
- **`apps/server/src/socket/handlers.ts`** — removed unused `prisma` import

#### Analytics Page — Real Data Wired

- **`apps/web/src/app/analytics/page.tsx`**
  - Fetches from `GET /api/analytics/user/:id` on mount
  - Skeleton loading states while data loads
  - Empty / zero state when no data yet
  - Fixed double type cast: `as unknown as AnalyticsData` (was `as AnalyticsData`)
  - Fallback to zero-state object on API error so UI always renders

#### Shared NavBar Component

- **`apps/web/src/components/layout/NavBar.tsx`** — new shared navigation bar used
  across all authenticated pages:
  - Logo linking to `/dashboard`
  - Centre nav links (Dashboard, Rooms, Analytics) or a configurable back-link
    (`backHref` / `backLabel` props)
  - Profile avatar button (shows first initial) with animated dropdown:
    - User name + email
    - Links: View Profile, Dashboard, Analytics, Rooms
    - Sign out button (calls `signOut({ callbackUrl: "/" })`)
  - Dropdown closes on outside click via `mousedown` listener
- **`apps/web/src/app/dashboard/page.tsx`** — inline `<nav>` replaced with `<NavBar />`
- **`apps/web/src/app/rooms/page.tsx`** — inline `<nav>` replaced with `<NavBar />`
- **`apps/web/src/app/analytics/page.tsx`** — inline `<nav>` replaced with
  `<NavBar backHref="/dashboard" backLabel="Dashboard" />`

#### Profile Page

- **`apps/web/src/app/profile/page.tsx`** — new page at `/profile`:
  - Avatar initial (first letter of `session.user.name`)
  - Display name, `@username`, bio
  - Inline edit form for username and bio (PATCH `/api/users/me`)
  - Stats row: Level, XP, Streak (days), Total Sessions
  - Animated XP progress bar toward next level (`XP % 500`)
  - Level title (Vibe Newbie → Vibe Seeker → Vibe Explorer → Vibe Adept → Vibe Master)
  - Dominant mood card (most frequent mood from last 30 sessions)
  - Recent mood history grid (up to 14 mood emojis with tooltips)
  - Rooms joined stat card
  - Empty state when no profile exists
  - Redirects to `/auth/signin` if unauthenticated

#### Creator Mode — Create Room Modal

- **`apps/web/src/app/rooms/page.tsx`** — "Create Room" button added to page header:
  - Unauthenticated users are redirected to sign-in
  - Authenticated users open the `CreateRoomModal`
- **`CreateRoomModal`** (inline component in `rooms/page.tsx`):
  - Room name (required, max 60 chars)
  - Room type selector (5 types: vent, ai_dj, debate, storytelling, lofi_chill)
  - Mood tag selector (10 moods with emoji)
  - Private room toggle (animated CSS toggle switch)
  - Calls `POST /api/rooms` via `createRoom()` from `api-client.ts`
  - On success: closes modal and navigates to the new room (`/rooms/:id`)
  - Inline error display on failure
  - Spring-animated entry/exit via `AnimatePresence`

#### Code Quality

- **`apps/web/src/app/mood/page.tsx`** — prefixed unused parameters in helper
  functions with `_` (`_mood` in `getMockEncouragement`, `_energy` in `getMockIntro`)
- **`apps/web/src/app/rooms/[id]/page.tsx`** — removed unused `useCallback`, `useRouter`,
  `addMessage`, `currentMood`, `useMoodStore` references
- Web TypeScript build (`tsc --noEmit`) passes with **zero errors** after all changes

---

## [0.4.0] — 2026-03-06

### Test Infrastructure & CI/CD Pipelines

#### Jest Test Suite (root-level `tests/`)

**Infrastructure**
- `jest.config.ts` (root) — 4 Jest projects: `packages`, `server`, `web`, `integration`
- `tests/tsconfig.json` — shared TS config for all test files (`module: CommonJS`, `moduleResolution: Node`, path aliases for all `@vibeverse/*` packages and `@/` web alias)
- `ts-jest` transform used across all projects; `jsdom` environment for web tests with `@testing-library/jest-dom`
- Integration project uses `testTimeout: 30000`

**Package tests** (`tests/packages/`)
- `shared-types.test.ts` — validates all exported types, enums (`MoodType`, `EnergyLevel`, `RoomType`, `ModerationAction`), and shape contracts for `UserProfile`, `Room`, `ChatMessage`, `OnboardingData`, `RoomSummaryInput/Output`
- `mood-colors.test.ts` — completeness and structure of `MOOD_COLORS` map (10 moods × CSS custom properties)
- `mood-labels.test.ts` — `MOOD_LABELS` and `ROOM_TYPE_LABELS` coverage and display string checks
- `ai-prompts.test.ts` — all 5 prompt builders: `buildMoodSessionPrompt`, `buildRoomTopicPrompt`, `buildModerationPrompt`, `buildRoomSummaryPrompt`, `buildSilenceBreakerPrompt`

**Server unit tests** (`tests/server/`)
- `middleware/auth.test.ts` — `requireAuth` (valid JWT, expired, malformed, missing) + `optionalAuth` (anonymous passthrough)
- `middleware/error-handler.test.ts` — `AppError` class construction + `errorHandler` Express middleware (AppError vs generic error)
- `middleware/socket-rate-limit.test.ts` — socket rate limiter with fake timers (allow / block / window reset)
- `services/ai.service.test.ts` — all 5 AI service functions with mocked `ai-client`: `generateMoodSession`, `generateRoomTopic`, `checkModeration`, `generateRoomSummary`, `generateSilenceBreaker`
- `routes/rooms.test.ts` — GET list, GET by id, POST create, POST join, DELETE leave
- `routes/sessions.test.ts` — POST create session, GET user history, PATCH complete
- `routes/analytics.test.ts` — GET user analytics, GET global analytics
- `routes/users.test.ts` — GET me, PATCH me, POST onboarding, GET public profile
- `routes/moderation.test.ts` — POST moderation check endpoint
- `routes/livekit.test.ts` — POST LiveKit token endpoint
- `socket/handlers.test.ts` — join-room, leave-room, send-message, send-reaction, disconnect with mock `socket`/`io` objects

**Web unit tests** (`tests/web/`)
- `stores/mood-store.test.ts` — all Zustand mood store actions and state transitions
- `stores/user-store.test.ts` — all Zustand user store actions
- `stores/room-store.test.ts` — all Zustand room store actions including 200-message cap enforcement
- `lib/api-client.test.ts` — all 10 API client functions with mocked global `fetch`
- `auth/nextauth.test.ts` — `authOptions` configuration, `jwt` callback (userId injection), `session` callback, `signIn` callback (profile auto-create, uniqueness, error resilience, safe username generation)

**Integration tests** (`tests/integration/`) — all external I/O fully mocked via Jest, no real DB/network
- `rooms.integration.test.ts` — full rooms API lifecycle: list with filter, get by id, create (+ AI fallback), join (full/inactive/404), leave
- `sessions.integration.test.ts` — create session (validation, AI call, history logging, XP), get history, PATCH complete
- `analytics.integration.test.ts` — user analytics (mood trend, completion rate, profile stats, zero-state), global analytics (counts, topMoods)

#### `package.json` Scripts
- Root `package.json`: `test`, `test:watch`, `test:coverage`, `test:packages`, `test:server`, `test:web`, `test:integration`
- `apps/server/package.json`: `test`, `test:watch`
- `apps/web/package.json`: `test`, `test:watch`

#### `turbo.json`
- Added `test` pipeline task (`cache: false`, `outputs: ["coverage/**"]`)

#### GitHub Actions CI/CD
- `.github/workflows/ci.yml` — runs on every push and PR to any branch:
  - `install` → `type-check` + `lint` + `test` (4×matrix) → `build`
  - Test matrix: `packages` | `server` | `web` | `integration` (fail-fast: false)
  - Coverage artifacts uploaded for `server` and `packages` projects (7-day retention)
  - Minimal env stubs injected for CI (all tests are fully mocked — no real secrets needed)
- `.github/workflows/pr-checks.yml` — PR-specific workflow:
  - Skips draft PRs automatically
  - Changed-file detection via `dorny/paths-filter` (server/web/packages/tests)
  - All 4 test projects run with `--coverage`
  - Coverage artifacts uploaded per PR (14-day retention)
  - `pr-ready` summary job acts as a single required status check for branch protection rules

#### Dependencies Added
- `apps/server` devDependencies: `jest`, `ts-jest`, `@types/jest`, `supertest`, `@types/supertest`
- `apps/web` devDependencies: `jest`, `jest-environment-jsdom`, `ts-jest`, `@types/jest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`

---

## [0.4.1] — 2026-03-06

### Test Fix — Analytics Mock Isolation

**Problem:** `tests/integration/analytics.integration.test.ts` — the test case
`"returns sessionCompletionRate = 0 when totalSessions is 0"` was receiving `80` instead of `0`.

**Root cause:** The inner `beforeEach` queued `mockResolvedValueOnce(4).mockResolvedValueOnce(5)`
on `mockPrismaMoodSession.count`. The test then appended two more `mockResolvedValueOnce(0)` calls —
but `jest.clearAllMocks()` (the outer `beforeEach`) does **not** drain the `Once` queue, only
resets call counts. The route consumed the first two queued values (4 and 5), ignoring the zeros.

**Fix:** Added `mockPrismaMoodSession.count.mockReset()` at the start of that specific test to
drain the queue before setting the zero-state values. All other tests continue to use the values
set by the inner `beforeEach` without interference.

---

## [0.4.2] — 2026-03-06

### CI Fix — Commit `package-lock.json`

**Problem:** GitHub Actions `npm ci` was failing because `package-lock.json` was out of sync
with `package.json` after the test devDependencies were added in v0.4.0. `npm ci` requires a
lock file that exactly matches the current dependency tree.

**Fix:** Ran `npm install` locally to regenerate `package-lock.json` and committed the updated
lock file. All CI runs using `npm ci` now pass cleanly.

**Files changed:**
- `package-lock.json` — regenerated and committed to repo

---

## [0.5.1] — 2026-04-02

### Phase 5 — Media Embeds (Spotify + YouTube)

**New Backend Services**

- **`apps/server/src/services/spotify.service.ts`** — Spotify Web API integration:
  - Client Credentials OAuth flow for server-to-server auth
  - Token caching in memory with 60-second buffer before expiry
  - Mood-to-search query mapping for all 10 moods
  - Energy level modifiers (1-5) affect search queries
  - Fallback tracks for when API is unavailable
  - Exports: `getSpotifyToken`, `buildSearchQuery`, `searchSpotifyTracks`, `getTracksForMood`

- **`apps/server/src/services/youtube.service.ts`** — YouTube Data API v3 integration:
  - Simple API key authentication
  - Mood-to-search query mapping for all 10 moods
  - Fallback videos for when API is unavailable
  - Exports: `buildYouTubeQuery`, `searchYouTubeVideos`, `getVideosForMood`

**New API Routes**

- **`apps/server/src/routes/media.ts`** — Media routes registered at `/api/media`:
  - `GET /api/media/spotify?mood=X&energy=Y` — Returns 5 Spotify tracks with embed URIs
  - `GET /api/media/youtube?mood=X` — Returns 3 YouTube videos with embed URLs
  - Zod validation for mood (10 types) and energy (1-5)
  - Returns `source: "spotify"|"youtube"|"fallback"` to indicate data origin

**Frontend Updates**

- **`apps/web/src/lib/api-client.ts`** — New API client functions:
  - `getSpotifyTracks(mood, energy?)` — Fetch Spotify tracks for mood
  - `getYouTubeVideos(mood)` — Fetch YouTube videos for mood
  - TypeScript interfaces: `SpotifyTrack`, `YouTubeVideo`, `SpotifyResponse`, `YouTubeResponse`

- **`apps/web/src/app/mood/page.tsx`** — Music phase enhanced:
  - Fetches real Spotify tracks and YouTube videos when entering music phase
  - Displays Spotify embeds with loading states
  - Displays YouTube embeds with loading states
  - Graceful fallback to static content when APIs unavailable

**Environment Variables**

- `.env.example` updated with:
  - `SPOTIFY_CLIENT_ID` — Spotify app client ID
  - `SPOTIFY_CLIENT_SECRET` — Spotify app client secret
  - `YOUTUBE_API_KEY` — YouTube Data API v3 key

**Tests Added (17 new tests)**

- `tests/server/services/spotify.service.test.ts`:
  - Token fetching and caching behavior
  - Search query building with mood/energy
  - Fallback track generation
  - All 10 moods produce fallback data

- `tests/server/services/youtube.service.test.ts`:
  - Search query building per mood
  - API response parsing
  - Fallback video generation
  - All 10 moods produce fallback data

- `tests/server/routes/media.test.ts`:
  - Spotify route validation (mood required, energy optional)
  - YouTube route validation
  - Invalid parameter handling (400 errors)
  - All 10 mood types accepted

**Test Count:** 393 tests (up from 376)

---

*Next: Redis Socket.io adapter, achievement unlock triggers, admin moderation dashboard*


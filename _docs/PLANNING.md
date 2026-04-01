# VibeVerse — Development Phases

> Complete roadmap from v0.1.0 to future phases. Each phase builds on the previous one.
> Current state: v0.5.1 — 393 tests passing, full CI/CD, LiveKit video, Spotify + YouTube integration.

---

## Table of Contents

### Completed Phases (v0.1.0 - v0.5.1)
1. [Phase 1 — Initial Build](#phase-1--initial-build-complete) ✅
2. [Phase 2 — Authentication & API Integration](#phase-2--authentication--api-integration-complete) ✅
3. [Phase 3 — Auth Hardening & User Layer](#phase-3--auth-hardening--user-layer-complete) ✅
4. [Phase 4 — Test Infrastructure & CI/CD](#phase-4--test-infrastructure--cicd-complete) ✅
5. [Phase 5 — Media Embeds (Spotify + YouTube)](#phase-5--media-embeds-spotify--youtube-complete) ✅

### Future Phases (v0.6.0+)
6. [Phase 6 — Redis & Real-Time Scaling](#phase-6--redis--real-time-scaling)
7. [Phase 7 — Achievement System](#phase-7--achievement-system) ⏳ Partial
8. [Phase 8 — Room Summary & Post-Room Experience](#phase-8--room-summary--post-room-experience)
9. [Phase 9 — Admin Moderation Dashboard](#phase-9--admin-moderation-dashboard)
10. [Phase 10 — Social Graph & Follow System](#phase-10--social-graph--follow-system)
11. [Phase 11 — AI Voice Host (LiveKit Agents)](#phase-11--ai-voice-host-livekit-agents) ⏳ Partial
12. [Phase 12 — Premium Subscription (Stripe)](#phase-12--premium-subscription-stripe)
13. [Phase 13 — Deployment & DevOps](#phase-13--deployment--devops) ⏳ Partial
14. [Phase 14 — E2E Testing & Coverage](#phase-14--e2e-testing--coverage)
15. [Phase 15 — Push Notifications](#phase-15--push-notifications)

---

## Phase 1 — Initial Build (COMPLETE) ✅

**Version:** v0.1.0 | **Status:** Complete

### Monorepo Setup ✅
- [x] Turborepo monorepo initialized
- [x] `apps/web` — Next.js 14 App Router
- [x] `apps/server` — Node.js Express + Socket.io
- [x] `packages/shared-types` — TypeScript types
- [x] `packages/ui` — Mood color system, labels
- [x] `packages/ai-prompts` — 5 prompt builders

### Database ✅
- [x] Full Prisma schema with 14 models
- [x] PostgreSQL with all enums and relations
- [x] NextAuth-compatible User/Account/Session tables

### Frontend ✅
- [x] Landing page with ambient orbs and mood pills
- [x] 5-step onboarding flow
- [x] Dashboard with mood selector and live rooms preview
- [x] 5-phase mood session player (Intro → Music → Interaction → Quote → Outro)
- [x] Live Rooms browser with mood + type filters
- [x] Individual room page with real-time chat, reactions, AI topic
- [x] Mood Analytics dashboard with charts

### Backend ✅
- [x] Express server with CORS, Helmet, Morgan, rate limiting
- [x] Socket.io with full room lifecycle
- [x] 90-second silence detection with AI silence breaker
- [x] REST routes: rooms, sessions, moderation, analytics, livekit
- [x] AI service layer (5 pipelines)
- [x] LiveKit token generation

### Mood-Adaptive Design ✅
- [x] CSS custom properties per mood (10 moods)
- [x] `data-mood` attribute drives theme
- [x] Zustand MoodThemeProvider

---

## Phase 2 — Authentication & API Integration (COMPLETE) ✅

**Version:** v0.2.0 - v0.2.1 | **Status:** Complete

### Authentication ✅
- [x] NextAuth handler with Google + Discord OAuth
- [x] PrismaAdapter integration
- [x] JWT strategy with userId
- [x] Auto-creates Profile on first sign-in
- [x] Custom sign-in and error pages

### Server Auth Middleware ✅
- [x] `requireAuth` and `optionalAuth` middleware
- [x] JWT verification using NEXTAUTH_SECRET

### User Routes ✅
- [x] `GET /api/users/me` — authenticated user + profile
- [x] `PATCH /api/users/me` — update profile
- [x] `POST /api/users/onboarding` — save onboarding data
- [x] `GET /api/users/:id` — public profile view

### Frontend API Integration ✅
- [x] Typed fetch client for all endpoints
- [x] Dashboard fetches live rooms from API
- [x] Mood session generated via API
- [x] Rooms page fetches from API with filters

### Prisma CLI Fix ✅
- [x] `dotenv-cli` wrapper for all Prisma scripts
- [x] Single root `.env` file works everywhere

---

## Phase 3 — Auth Hardening & User Layer (COMPLETE) ✅

**Version:** v0.3.0 | **Status:** Complete

### Auth Fixes ✅
- [x] All auth-critical env vars in Next.js config
- [x] Fixed Profile.create() invalid fields
- [x] Suspense boundaries for useSearchParams()
- [x] Reduced Prisma log level

### Server Stability ✅
- [x] EADDRINUSE error handler
- [x] Multi-provider AI client (OpenAI/Groq/Gemini)
- [x] Lazy initialization for AI providers

### Route Bug Fixes ✅
- [x] Analytics route aggregation fixes
- [x] Users route schema fixes
- [x] Unused import cleanup

### Analytics Page ✅
- [x] Real data from API
- [x] Skeleton loading states
- [x] Zero-state fallback

### Shared NavBar ✅
- [x] Profile avatar dropdown
- [x] Sign-out functionality
- [x] Used across all authenticated pages

### Profile Page ✅
- [x] XP, level, streak display
- [x] Inline edit for username/bio
- [x] Dominant mood card
- [x] Recent mood history grid

### Creator Mode ✅
- [x] Create Room modal on /rooms page
- [x] Room name, type, mood, private toggle
- [x] AI generates topic on creation

---

## Phase 4 — Test Infrastructure & CI/CD (COMPLETE) ✅

**Version:** v0.4.0 - v0.4.2 | **Status:** Complete

### Jest Test Suite ✅
- [x] 4 Jest projects: packages, server, web, integration
- [x] 376 tests across 23 test files
- [x] All external I/O fully mocked

### Package Tests ✅
- [x] shared-types — type shape and enum contracts
- [x] mood-colors — MOOD_COLORS map completeness
- [x] mood-labels — label coverage
- [x] ai-prompts — all 5 prompt builders

### Server Tests ✅
- [x] Middleware tests (auth, error-handler, rate-limit)
- [x] AI service tests (all 5 pipelines)
- [x] Route tests (rooms, sessions, analytics, users, moderation, livekit)
- [x] Socket handler tests

### Web Tests ✅
- [x] Zustand store tests (mood, user, room)
- [x] API client tests
- [x] NextAuth config tests

### Integration Tests ✅
- [x] Rooms API lifecycle
- [x] Sessions API lifecycle
- [x] Analytics API

### CI/CD Pipelines ✅
- [x] `ci.yml` — push/PR: install → type-check + lint + test → build
- [x] `pr-checks.yml` — coverage, changed-file detection, pr-ready gate
- [x] Coverage artifacts uploaded

---

## Recent Additions (v0.5.0) ✅

**Bug Fixes:**
- [x] Fixed Groq AI model (updated from decommissioned `llama3-8b-8192` to `llama-3.1-8b-instant`)
- [x] Fixed Socket.io connection env var (`NEXT_PUBLIC_API_URL`)
- [x] Added Discord auth toggle (`ENABLE_DISCORD_AUTH` env var)

**New Features (partial implementations from later phases):**
- [x] Next.js optimization config (bundle splitting, image optimization)
- [x] Database seed script with sample data (from Phase 7)
- [x] LiveKit video components (`LiveKitVideo.tsx`, `VideoRoom.tsx`) (from Phase 11)
- [x] Deployment documentation (`DEPLOYMENT.md`) (from Phase 13)
- [x] Updated README with accurate feature list

---

## Phase 5 — Media Embeds (Spotify + YouTube) (COMPLETE) ✅

**Version:** v0.5.1 | **Status:** Complete

**Goal:** Enrich the mood session player with real music and video content matched to the user's current mood and energy level.

### New Files ✅

| File | Purpose |
|------|---------|
| `apps/server/src/services/spotify.service.ts` | Spotify Web API client — mood-to-track search |
| `apps/server/src/services/youtube.service.ts` | YouTube Data API client — mood-to-clip search |
| `apps/server/src/routes/media.ts` | New route group: `/api/media/spotify` and `/api/media/youtube` |

### New API Routes ✅

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/media/spotify?mood=X&energy=Y` | Returns 5 track objects (name, artist, previewUrl, embedUri) |
| `GET` | `/api/media/youtube?mood=X` | Returns 3 video objects (videoId, title, thumbnailUrl, embedUrl) |

### Spotify Integration ✅

- [x] **Auth:** Client Credentials flow (`POST https://accounts.spotify.com/api/token`)
- [x] **Search:** `GET https://api.spotify.com/v1/search?q={mood-keywords}&type=track&limit=5`
- [x] **Mood keyword mapping:** all 10 moods map to curated search queries
  - e.g. `lonely` → `"late night indie sad"`, `motivated` → `"workout hype EDM"`
- [x] **Token caching:** access token cached in memory with 60-second buffer before expiry
- [x] **Fallback tracks:** curated tracks returned when API is unavailable
- [x] **Response shape:**
  ```ts
  { tracks: SpotifyTrack[], source: "spotify" | "fallback" }
  ```
- [x] **Embed:** Spotify iframes use `https://open.spotify.com/embed/track/{trackId}`

### YouTube Integration ✅

- [x] **API:** YouTube Data API v3 — `GET /youtube/v3/search?part=snippet&type=video&q={query}&maxResults=3`
- [x] **Mood keyword mapping:** all 10 moods map to YouTube-specific search queries
  - e.g. `calm` → `"calm lofi study music"`, `anxious` → `"anxiety relief breathing music"`
- [x] **Fallback videos:** curated videos returned when API is unavailable
- [x] **Response shape:**
  ```ts
  { videos: YouTubeVideo[], source: "youtube" | "fallback" }
  ```
- [x] **Embed:** `https://www.youtube.com/embed/{videoId}?autoplay=0&rel=0`

### Frontend Changes ✅

- [x] `apps/web/src/app/mood/page.tsx` — Music phase updated:
  - Calls `GET /api/media/spotify?mood=X&energy=Y` on mount
  - Calls `GET /api/media/youtube?mood=X` on mount
  - Renders Spotify embeds with loading states
  - Renders YouTube embeds below
  - Graceful fallback when APIs unavailable

### Tests ✅

- [x] `tests/server/services/spotify.service.test.ts` — token fetch, caching, search, fallback
- [x] `tests/server/services/youtube.service.test.ts` — search, query building, fallback
- [x] `tests/server/routes/media.test.ts` — route validation, parameter handling, error responses
  - Skeleton loaders while fetching
  - Graceful fallback to static mood color card if APIs fail

### New Env Vars

```env
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
YOUTUBE_API_KEY=...
```

### Tests to Write

- `tests/server/services/spotify.service.test.ts` — token fetch, search, keyword mapping
- `tests/server/services/youtube.service.test.ts` — search, keyword mapping, error fallback
- `tests/server/routes/media.test.ts` — GET spotify, GET youtube, validation errors

---

## Phase 6 — Redis & Real-Time Scaling

**Goal:** Enable the Socket.io server to scale horizontally across multiple instances without losing room state.

### Infrastructure Changes

- Add `@socket.io/redis-adapter` to `apps/server`
- Add `ioredis` client in `apps/server/src/lib/redis.ts`
- Replace in-memory Socket.io adapter with Redis adapter in `apps/server/src/index.ts`

### New File: `apps/server/src/lib/redis.ts`

```ts
import { Redis } from "ioredis";
export const redis = new Redis(process.env.REDIS_URL!);
export const redisSub = new Redis(process.env.REDIS_URL!);
```

### Room State Cache

- On `room:join` → `redis.sadd(\`room:${roomId}:participants\`, userId)`
- On `room:leave` / `disconnect` → `redis.srem(\`room:${roomId}:participants\`, userId)`
- On `GET /api/rooms/:id` → augment `participantCount` from Redis set size (real-time count)
- TTL: 24 hours (rooms expire if inactive)

### Message Cache

- On each `room:message` broadcast → `redis.lpush(\`room:${roomId}:messages\`, JSON.stringify(msg))`
- Trim to last 50 messages: `redis.ltrim(\`room:${roomId}:messages\`, 0, 49)`
- On `room:join` → emit last 20 cached messages to the new participant so they have context

### New Env Var

```env
REDIS_URL=redis://localhost:6379
```

### Scaling Notes

- With the Redis adapter, any number of server instances can share the same Socket.io namespace
- Room state (participant list, message cache) survives individual server restarts
- Required before Kubernetes / Railway horizontal scaling

### Tests to Write

- `tests/server/lib/redis.test.ts` — connection, basic get/set (mock ioredis)
- Update `tests/server/socket/handlers.test.ts` — verify Redis calls on join/leave/message

---

## Phase 7 — Achievement System

**Goal:** Unlock achievements automatically as users hit milestones. Push real-time notifications to the client.

**Status:** ⏳ Partial (seed script done, unlock logic pending)

### DB Status ✅

The `Achievement` and `UserAchievement` models already exist in the Prisma schema. Achievements need to be seeded and unlock logic needs to be implemented.

### Seed Script ✅ DONE

`apps/web/prisma/seed.ts` — creates the 8 achievement rows (implemented in v0.5.0):

| Key | Name | Description | XP Reward |
|-----|------|-------------|-----------|
| `first_session` | First Step | Complete your first mood session | 50 |
| `session_streak_3` | 3-Day Streak | Log mood 3 days in a row | 75 |
| `session_streak_7` | Week Warrior | Log mood 7 days in a row | 150 |
| `session_streak_30` | Monthly Master | Log mood 30 days in a row | 500 |
| `first_room` | Social Butterfly | Join your first Vibe Room | 50 |
| `room_veteran` | Room Veteran | Join 10 different rooms | 200 |
| `mood_explorer` | Mood Explorer | Log all 10 different moods | 300 |
| `vibe_creator` | Vibe Creator | Create your first room | 100 |

### New File: `apps/server/src/services/achievements.service.ts` ❌ TODO

```ts
export async function checkAndUnlockAchievements(
  userId: string,
  trigger: AchievementTrigger,
  io: Server
): Promise<void>
```

- Called after: session complete, room join, room create, mood log
- Queries `UserAchievement` to see what's already unlocked
- Checks milestone conditions against `Profile` stats
- For each newly unlocked achievement: creates `UserAchievement` row, grants XP to `Profile`
- Emits `achievements:unlocked` socket event to the user's personal socket room

### Socket Event ❌ TODO

**Server → Client:**
- `achievements:unlocked` — `{ achievements: Achievement[] }` — fired when one or more achievements unlock

### Frontend Changes ❌ TODO

- Toast notification component in `apps/web/src/components/AchievementToast.tsx`
- Listens for `achievements:unlocked` on the Socket.io client
- Animated slide-in with achievement name, description, and XP reward
- Auto-dismisses after 5 seconds

### Tests to Write

- `tests/server/services/achievements.service.test.ts` — each trigger type, deduplication, XP grant

---

## Phase 8 — Room Summary & Post-Room Experience

**Goal:** When a room ends, automatically generate a summary using Pipeline 4 and provide a post-room experience for participants.

### DB Status

`Room.summaryJson` field already exists in the schema (type `Json?`). Just needs to be populated.

### New API Route

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/rooms/:id/end` | Required | Mark room inactive, trigger summary generation |
| `GET` | `/api/rooms/:id/summary` | No | Get the generated summary for a closed room |

### `POST /api/rooms/:id/end` Flow

1. Verify caller is the room creator (auth required)
2. Set `room.isActive = false` in DB
3. Fetch last 50 messages from DB (or Redis cache)
4. Call `generateRoomSummary()` from `ai.service.ts`
5. Store result in `room.summaryJson`
6. Emit `room:ended` socket event to all participants in the room
7. Return `{ summary: RoomSummaryOutput }`

### New Frontend Page: `/rooms/:id/summary`

- Accessible after room ends (linked from `room:ended` event)
- Shows: room name, mood, duration, participant count
- Summary paragraph (from `summaryJson.summary`)
- Key quotes grid (from `summaryJson.keyQuotes`)
- Emotional tone badge (from `summaryJson.emotionalTone`)
- "Join another room" CTA button

### Tests to Write

- `tests/server/routes/rooms.test.ts` — add tests for `POST /:id/end` and `GET /:id/summary`
- `tests/integration/rooms.integration.test.ts` — end-to-end room close flow

---

## Phase 9 — Admin Moderation Dashboard

**Goal:** Give admins a UI to review flagged content, resolve reports, and manage users.

### DB Changes

- Add `isAdmin: Boolean @default(false)` field to `Profile` model
- New migration required

### New Frontend Page: `/admin`

- Role-gated: redirects to `/dashboard` if `profile.isAdmin === false`
- Tabs: Reports | Flagged Messages | Users

### Reports Tab

- Lists all unresolved `Report` records with message content, reporter, timestamp
- Actions: Resolve (mark as reviewed), Escalate (flag for deeper review), Dismiss

### Flagged Messages Tab

- Lists all `Message` records where `flagged = true`, ordered by moderation score descending
- Shows: message text, moderation risk score, action taken, room context
- Actions: Clear flag, Permanently delete

### Users Tab

- Search users by email or username
- View profile stats (XP, level, streak, session count)
- Actions: Shadow ban (`isShadowBanned = true`), Unban, View full profile

### New Server Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/admin/reports` | Admin | List all unresolved reports |
| `PATCH` | `/api/admin/reports/:id` | Admin | Resolve / escalate / dismiss a report |
| `GET` | `/api/admin/messages/flagged` | Admin | List flagged messages |
| `DELETE` | `/api/admin/messages/:id` | Admin | Delete a message |
| `PATCH` | `/api/admin/users/:id/ban` | Admin | Toggle shadow ban |

### New Middleware

`apps/server/src/middleware/requireAdmin.ts` — verifies `profile.isAdmin === true` after `requireAuth`.

---

## Phase 10 — Social Graph & Follow System

**Goal:** Let users follow each other and see activity from people they follow.

### DB Status

`Follow` model already exists: `{ followerId, followingId }` with unique constraint.

### New Server Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/users/:id/follow` | Required | Follow a user |
| `DELETE` | `/api/users/:id/follow` | Required | Unfollow a user |
| `GET` | `/api/users/:id/followers` | Optional | List followers |
| `GET` | `/api/users/:id/following` | Optional | List who user follows |
| `GET` | `/api/feed` | Required | Activity feed (friends joining rooms) |

### Frontend Changes

- Profile page: follow/unfollow button (with loading state + optimistic update)
- Profile page: follower count and following count (clickable → modal list)
- Dashboard: "Friends in rooms now" section — shows rooms where followed users are active
- Notification on `room:participant-joined` if the participant is someone you follow

### Activity Feed (`GET /api/feed`)

- Returns last 20 events from people the user follows
- Event types: `joined_room`, `completed_session`, `achievement_unlocked`
- Paginated with cursor

---

## Phase 11 — AI Voice Host (LiveKit Agents)

**Goal:** Add an AI-powered voice host to every Vibe Room that speaks the opening topic, prompts during lulls, and delivers the silence breaker as audio.

**Status:** ⏳ Partial (video components done, voice agent pending)

### Completed in v0.5.0 ✅

- [x] `apps/web/src/components/rooms/LiveKitVideo.tsx` — Video grid and audio-only layouts
- [x] `apps/web/src/components/rooms/VideoRoom.tsx` — Video wrapper with token fetching
- [x] Video panel integrated into room page with toggle button
- [x] `@livekit/components-styles` dependency added

### Remaining Work ❌ TODO

### New Dependency

- `@livekit/agents` (LiveKit Agents SDK)
- `@livekit/agents-plugins-openai` (OpenAI STT/TTS plugin)

### Architecture

- A separate long-running process (`apps/agent/`) — a LiveKit Agent worker
- The agent is a virtual participant that joins every active room as `"AI Host"`
- On room join: speaks the `aiTopic` aloud using TTS
- Monitors audio activity: if 90s silence detected, speaks the silence breaker
- Periodically (every ~5 min) delivers a follow-up prompt from `aiFollowUps`

### New Files

```
apps/agent/
├── src/
│   └── index.ts       # Agent worker entry point
├── package.json
└── tsconfig.json
```

### New Env Vars

```env
LIVEKIT_AGENT_API_KEY=...
LIVEKIT_AGENT_API_SECRET=...
OPENAI_TTS_VOICE=alloy          # or: echo, fable, onyx, nova, shimmer
```

### Frontend Changes

- Room page: "AI Host" participant shown with a distinct avatar (robot icon)
- Chat displays `[AI Host spoke]` message when the agent delivers audio (for users with audio off)

---

## Phase 12 — Premium Subscription (Stripe)

**Goal:** Monetize VibeVerse with a premium tier. Gate advanced features behind a paywall.

### DB Status

`Subscription` model already exists: `{ userId, tier (FREE/PREMIUM), stripeCustomerId, stripeSubscriptionId, currentPeriodEnd }`.

### New Dependencies

- `stripe` npm package (server)

### New Server Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/subscriptions/checkout` | Required | Create Stripe Checkout session |
| `POST` | `/api/subscriptions/webhook` | Stripe signature | Handle Stripe events |
| `GET` | `/api/subscriptions/status` | Required | Get current subscription status |
| `DELETE` | `/api/subscriptions/cancel` | Required | Cancel subscription at period end |

### Stripe Checkout Flow

1. `POST /api/subscriptions/checkout` — create Stripe Customer + Checkout Session, return `sessionUrl`
2. Frontend redirects user to `sessionUrl`
3. User completes payment on Stripe-hosted page
4. Stripe sends `checkout.session.completed` event to webhook
5. Webhook updates `Subscription.tier = PREMIUM` and sets `stripeSubscriptionId`

### Premium Features

| Feature | Free | Premium |
|---------|------|---------|
| Private room creation | No | Yes |
| Custom mood packs | No | Yes |
| Session history | 30 days | Unlimited |
| Room history | 10 rooms | Unlimited |
| AI session quality | Standard | Enhanced (GPT-4o) |

### New Env Vars

```env
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PREMIUM_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...
```

---

## Phase 13 — Deployment & DevOps

**Goal:** Ship VibeVerse to production with a stable, repeatable deployment pipeline.

**Status:** ⏳ Partial (documentation done, actual deployment pending)

### Completed in v0.5.0 ✅

- [x] `DEPLOYMENT.md` — Comprehensive deployment guide for Vercel/Railway/Neon
- [x] `README.md` — Updated with accurate feature list and quick start
- [x] `apps/web/next.config.mjs` — Production optimization (bundle splitting, compression)
- [x] `.env.example` — Updated with all required env vars

### Remaining Work ❌ TODO

### Frontend Deployment — Vercel

- Connect GitHub repo to Vercel project
- Set all `NEXT_PUBLIC_*` and server-side env vars in Vercel dashboard
- `apps/web` is the root directory for the Vercel project
- Preview deployments auto-created on every PR
- Production deployment on merge to `main`

### Backend Deployment — Railway (or Render)

- Create a Railway project, connect to GitHub repo
- Set `RAILWAY_ROOT_DIR=apps/server`
- All env vars set in Railway dashboard
- Auto-deploys on merge to `main`
- Health check: `GET /health` endpoint

### New GitHub Actions Workflow: `deploy.yml`

```yaml
on:
  push:
    branches: [main]

jobs:
  deploy-web:
    # Trigger Vercel deploy hook via curl
  deploy-server:
    # Trigger Railway deploy hook via curl
```

### Docker Compose (Local Dev)

`docker-compose.yml` at the repo root for spinning up local PostgreSQL + Redis:

```yaml
services:
  postgres:
    image: postgres:15
    ports: ["5432:5432"]
    environment:
      POSTGRES_DB: vibeverse
      POSTGRES_USER: vibeverse_user
      POSTGRES_PASSWORD: yourpassword

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
```

### Neon Branch Strategy

- `main` branch DB → production Neon branch
- `dev` branch DB → development Neon branch
- PR preview deployments use the dev branch

### Production Checklist

- [ ] `NEXTAUTH_URL` set to production domain
- [ ] OAuth callback URLs updated in Google/Discord consoles
- [ ] `NODE_ENV=production` set on server
- [ ] Database using production Neon branch
- [ ] Redis URL pointing to production Redis instance
- [ ] Stripe webhook endpoint registered with production URL
- [ ] LiveKit project using production credentials

---

## Phase 14 — E2E Testing & Coverage

**Goal:** Validate critical user flows end-to-end and track coverage across the codebase.

### E2E Framework

- **Playwright** (preferred over Cypress for Next.js App Router compatibility)
- Tests live in `tests/e2e/`
- Separate `playwright.config.ts` at repo root

### Critical Flows to Cover

| Flow | Steps |
|------|-------|
| Auth flow | Load landing → click Sign In → mock OAuth → land on dashboard |
| Onboarding | Sign in as new user → complete 5 steps → reach dashboard |
| Mood session | Dashboard → select mood → complete all 5 phases → return to rooms |
| Room join | Rooms page → click a room → load live room → send a message |
| Creator Mode | Rooms page → Create Room → fill form → submit → land in new room |
| Profile | NavBar → Profile link → view stats → edit username → save |

### Codecov Integration

- Install `codecov` GitHub Action in `ci.yml`
- Upload coverage after `test:coverage` step
- Add coverage badge to `README.md`
- Set coverage thresholds in `jest.config.js`:
  ```js
  coverageThreshold: {
    global: { branches: 70, functions: 75, lines: 75, statements: 75 }
  }
  ```

### New Scripts

```bash
npm run test:e2e            # run all Playwright tests
npm run test:e2e:headed     # run with visible browser
npm run test:e2e:ui         # Playwright interactive UI
```

---

## Phase 15 — Push Notifications

**Goal:** Re-engage users with timely notifications about social activity and streak reminders.

### Technology

- **Web Push API** with service workers
- `web-push` npm package on the server for VAPID key generation and push dispatch

### New DB Model

```prisma
model PushSubscription {
  id        String   @id @default(cuid())
  userId    String
  endpoint  String   @unique
  p256dh    String
  auth      String
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### New Server Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/notifications/subscribe` | Required | Save push subscription from browser |
| `DELETE` | `/api/notifications/unsubscribe` | Required | Remove push subscription |

### Notification Triggers

| Event | Notification |
|-------|-------------|
| A followed user joins a room | "Alex just joined Late Night Calm — come join!" |
| Streak at risk (23h since last session) | "Your 7-day streak ends in 1 hour!" |
| New achievement unlocked | "You unlocked Week Warrior — 150 XP earned!" |
| A room matching your top mood is created | "New calm room just opened — Midnight Thoughts" |

### Frontend Changes

- `apps/web/src/app/dashboard/page.tsx` — "Enable notifications" prompt on first load
- Service worker: `apps/web/public/sw.js` — handles `push` events and shows browser notifications
- Settings page (new): `/settings` — toggle notification preferences

### New Env Vars

```env
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_EMAIL=mailto:admin@vibeverse.app
```

---

*Last updated: 2026-04-02*
*Version: v0.5.0 — Phases 1-4 complete, partial progress on 7, 11, 13*

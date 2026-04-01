# VibeVerse — Master Documentation

> Emotion-Driven Social Entertainment Platform
> Platform Vibe: **Hybrid Calm + Hype** (mood-adaptive)

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Monorepo Structure](#monorepo-structure)
4. [Feature Map](#feature-map)
5. [AI Layer](#ai-layer)
6. [Database Schema](#database-schema)
7. [Real-Time Layer](#real-time-layer)
8. [User Journey](#user-journey)
9. [Color System](#color-system)
10. [Scaling Strategy](#scaling-strategy)
11. [Environment Setup](#environment-setup)
12. [Testing](#testing)
13. [CI/CD](#cicd)

---

## Overview

VibeVerse answers one question: **"How do you feel?"**

Most apps ask what you want to watch. VibeVerse starts with emotion and builds the entire experience around it — content, community, and AI all adapt to your current emotional state.

**Three layers:**
1. Personal Mood Engine — private, 10-minute personalized sessions
2. Social Vibe Rooms — live audio rooms grouped by mood
3. AI Intelligence Core — 4 pipelines driving the whole platform

---

## Architecture

### Frontend: `/apps/web`
- **Next.js 14** (App Router, SSR)
- **Tailwind CSS** with mood-adaptive CSS variables
- **Framer Motion** for transitions and modal animations
- **Zustand** for state (mood, user, room stores)
- **NextAuth.js** with Google + Discord OAuth (PrismaAdapter)
- **LiveKit client SDK** for audio
- **Socket.io client** for real-time chat
- **Recharts** for analytics visualizations

### Backend: `/apps/server`
- **Node.js + Express** REST API
- **Socket.io** for room lifecycle + chat
- **LiveKit Server SDK** for audio room tokens
- **Multi-provider AI client** — OpenAI / Groq / Gemini, controlled by `AI_PROVIDER` env var
- **Prisma ORM** connected to PostgreSQL (Neon hosted)

### Database
- **PostgreSQL** via Prisma (Neon hosted, not localhost)
- 14 models (see Database Schema section)

### Packages
- `@vibeverse/shared-types` — TypeScript types shared across web/server
- `@vibeverse/ui` — Mood color system + label maps
- `@vibeverse/ai-prompts` — All prompt builder functions

---

## Monorepo Structure

```
/
├── apps/
│   ├── web/                   # Next.js 14 frontend
│   │   ├── src/
│   │   │   ├── app/           # Next.js App Router pages
│   │   │   │   ├── page.tsx                  # Landing page
│   │   │   │   ├── onboarding/page.tsx        # 5-step onboarding
│   │   │   │   ├── dashboard/page.tsx         # Main mood hub
│   │   │   │   ├── mood/page.tsx              # 10-min mood session
│   │   │   │   ├── rooms/page.tsx             # Room browser + Creator Mode
│   │   │   │   ├── rooms/[id]/page.tsx        # Live room
│   │   │   │   ├── analytics/page.tsx         # Mood analytics (real API)
│   │   │   │   ├── profile/page.tsx           # User profile page
│   │   │   │   └── auth/
│   │   │   │       ├── signin/page.tsx        # OAuth sign-in
│   │   │   │       └── error/page.tsx         # Auth error page
│   │   │   ├── components/
│   │   │   │   └── layout/
│   │   │   │       ├── providers.tsx          # Session + theme provider
│   │   │   │       └── NavBar.tsx             # Shared nav with profile dropdown
│   │   │   ├── lib/
│   │   │   │   ├── prisma.ts                  # Prisma singleton (NextAuth adapter)
│   │   │   │   └── api-client.ts              # Typed fetch client for all endpoints
│   │   │   └── store/
│   │   │       ├── mood-store.ts              # Zustand mood state
│   │   │       ├── user-store.ts              # Zustand user state
│   │   │       └── room-store.ts              # Zustand room state
│   │   └── prisma/schema.prisma              # Full DB schema (14 models)
│   │
│   └── server/                # Express + Socket.io backend
│       └── src/
│           ├── index.ts                       # Server entry (EADDRINUSE handled)
│           ├── routes/
│           │   ├── rooms.ts                   # Room CRUD + join
│           │   ├── sessions.ts                # Mood session generation
│           │   ├── moderation.ts              # AI moderation endpoint
│           │   ├── analytics.ts               # User + global analytics
│           │   ├── users.ts                   # Profile CRUD + onboarding
│           │   └── livekit.ts                 # LiveKit token generation
│           ├── services/
│           │   └── ai.service.ts              # All AI pipelines
│           ├── socket/
│           │   └── handlers.ts                # Socket.io event handlers
│           ├── middleware/
│           │   ├── auth.ts                    # requireAuth / optionalAuth
│           │   ├── error-handler.ts           # Global error handler
│           │   └── socket-rate-limit.ts       # Per-socket rate limiting
│           └── lib/
│               ├── prisma.ts                  # Prisma client singleton
│               ├── ai-client.ts               # Multi-provider AI client (lazy init)
│               ├── openai.ts                  # Re-exports from ai-client
│               └── livekit.ts                 # LiveKit token builder
│
├── packages/
│   ├── shared-types/src/index.ts              # All TypeScript interfaces
│   ├── ui/src/
│   │   ├── mood-colors.ts                     # 10-mood color system
│   │   └── mood-labels.ts                     # Mood + room type labels
│   └── ai-prompts/src/index.ts                # 5 prompt builders
│
├── tests/                                     # Root-level test suite (4 Jest projects)
│   ├── tsconfig.json                          # Shared TS config for all test files
│   ├── packages/                              # Package unit tests (4 files)
│   ├── server/                                # Server unit tests (10 files)
│   ├── web/                                   # Web unit tests (5 files)
│   └── integration/                           # Integration tests (4 files, 30s timeout)
│
├── .github/
│   └── workflows/
│       ├── ci.yml                             # Push/PR: install→type-check+lint+test→build
│       └── pr-checks.yml                      # PR: coverage, changed-file detection, pr-ready gate
│
├── docs/
│   ├── ARCHITECTURE.md                        # This file
│   ├── ROADMAP.md                             # Development phases
│   └── API.md                                 # API reference
├── CHANGELOG.md                               # Version history
├── CONTRIBUTING.md                            # Contribution guidelines
├── SECURITY.md                                # Security policy
└── CODE_OF_CONDUCT.md                         # Community standards
```

---

## Feature Map

### A. Onboarding (5 steps)
1. **Mood selection** — 10 moods with emoji + description
2. **Energy level** — 1-5 scale
3. **Personality** — Introvert / Ambivert / Extrovert
4. **Music preferences** — 8 genres (multi-select)
5. **Help strategies** — What usually helps (multi-select)

State persisted via Zustand + localStorage.

### B. Mood Engine
- User selects mood from dashboard
- System routes to `/mood?mood=X&energy=Y`
- AI generates: session title, theme color, encouragement, intro paragraph, micro-interaction, quote card
- Session phases: Intro → Music → Interaction → Quote → Outro
- **Micro-interactions:** Breathing (4-7-8), Reflection, Challenge, Gratitude, Affirmation
- **Completion:** +25 XP, session stored in DB, redirect to rooms
- Authenticated: AI session from `POST /api/sessions`; unauthenticated: local mock fallback

### C. Vibe Rooms
- 5 types: AI DJ, Vent, Debate, Storytelling, LoFi Chill
- Features: live audio (LiveKit), real-time chat (Socket.io), reactions, raise hand, AI topic
- AI generates opening question + 3 follow-up prompts per room
- Silence breaker: 90s of inactivity → AI sends a re-engagement message
- **Creator Mode:** authenticated users can create rooms from `/rooms` via modal
  (name, type, mood tag, private toggle) — calls `POST /api/rooms`, navigates to new room

### D. Analytics Dashboard
- Energy trend chart (last 30 sessions, Recharts)
- Mood frequency bar chart
- Session stats (total, completion rate)
- XP + level progress bar
- Achievement grid (6 achievements, unlockable)
- Real data from `GET /api/analytics/user/:id`; zero-state fallback on error

### E. Profile Page
- Avatar initial, display name, `@username`, bio
- Inline editing: username + bio via `PATCH /api/users/me`
- Stats: Level, XP, Streak, Total Sessions
- Animated XP progress bar
- Level titles: Vibe Newbie → Vibe Seeker → Vibe Explorer → Vibe Adept → Vibe Master
- Dominant mood card (most frequent from analytics)
- Recent mood history grid (last 14 sessions as emoji)
- Rooms joined count

### F. Navigation
- Shared `NavBar` component across all authenticated pages
- Profile avatar dropdown: user info, nav links, sign-out
- Closes on outside click

### G. Safety Layer
- All messages pass through AI moderation
- Risk score 0-1 → action: allow / warn / mute / remove / flag
- Socket-level rate limiting (5 messages / 5s)
- Shadow ban support in DB (`isShadowBanned` field)
- Report system (Message → Report → Admin review)

---

## AI Layer

### Provider Selection
Controlled by `AI_PROVIDER` env var. Defaults to `openai`.

| Provider | Env var | Default model |
|----------|---------|---------------|
| OpenAI | `AI_PROVIDER=openai` | `gpt-4o-mini` (override: `OPENAI_MODEL`) |
| Groq | `AI_PROVIDER=groq` | `llama-3.1-8b-instant` (override: `GROQ_MODEL`) |
| Gemini | `AI_PROVIDER=gemini` | `gemini-1.5-flash` (override: `GEMINI_MODEL`) |

All providers are lazily initialized — no SDK constructor is called at module load time.

### Pipeline 1: Mood Session Generator
**Input:** mood, energy level, user history, time of day, music preferences
**Output:** title, themeColor, encouragementMessage, aiIntro, microInteraction, quoteCard
**Model:** GPT-4o-mini (or configured provider), JSON mode, temp 0.8

### Pipeline 2: Room Topic Generator
**Input:** roomMood, roomType, participantCount, timeOfDay
**Output:** conversationStarter, followUpPrompts[3], ambientSuggestion
**Model:** GPT-4o-mini, JSON mode, temp 0.8

### Pipeline 3: Moderation
**Input:** messageText, userId, roomId
**Output:** riskScore (0-1), action (allow/warn/mute/remove/flag), reason
**Model:** GPT-4o-mini, JSON mode, temp 0.1

### Pipeline 4: Room Summary
**Input:** last 50 messages, duration, mood, participant count
**Output:** summary paragraph, keyQuotes[3], emotionalTone
**Model:** GPT-4o-mini, JSON mode, temp 0.7

### Pipeline 5: Silence Breaker
**Input:** mood, roomType
**Output:** plain text re-engagement message (≤20 words)
**Trigger:** 90 seconds of silence in a room with 2+ participants

---

## Database Schema

Tables (PostgreSQL via Prisma):

| Table | Description |
|-------|-------------|
| `User` | Auth user (NextAuth compatible) — `name`, `email`, `image` |
| `Profile` | Extended user data — `username`, `bio`, `xp`, `level`, `currentStreak`, `personalityType`, `musicPreferences` |
| `Account` | OAuth accounts (NextAuth) |
| `Session` | Auth sessions (NextAuth) |
| `MoodHistory` | Per-entry mood log with `energyLevel` and `timeOfDay` |
| `MoodSession` | Generated 10-min sessions with full AI content JSON |
| `Room` | Vibe rooms — type, mood, topic, LiveKit room name, private flag |
| `RoomParticipant` | Who joined which room and when |
| `Message` | Chat messages with moderation scores and `flagged` boolean |
| `Report` | User reports on messages |
| `Achievement` | Achievement definitions (8 types) |
| `UserAchievement` | Unlocked achievements per user |
| `Subscription` | Free / Premium tier |
| `Follow` | Social graph (follower ↔ following) |

**Key constraints:**
- `Profile.username` — unique, indexed
- `RoomParticipant` — unique on `[roomId, userId]`
- `Follow` — unique on `[followerId, followingId]`
- `Room.livekitRoomName` — unique

---

## API Routes

### Sessions
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/sessions` | No | Generate AI mood session |
| GET | `/api/sessions/user/:userId` | No | Get user session history |
| PATCH | `/api/sessions/:id/complete` | No | Mark session complete, grant XP |

### Rooms
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/rooms` | No | List active rooms (filter by `?mood=`) |
| POST | `/api/rooms` | No | Create a room |
| GET | `/api/rooms/:id` | No | Get single room |
| POST | `/api/rooms/:id/join` | No | Join room, get LiveKit token |

### Users
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/users/me` | Required | Get own user + profile + achievements |
| PATCH | `/api/users/me` | Required | Update username, bio |
| POST | `/api/users/onboarding` | Required | Save onboarding data |
| GET | `/api/users/:id` | Optional | Public profile view |

### Analytics
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/analytics/user/:userId` | No | User analytics (mood trend, XP, streak) |
| GET | `/api/analytics/global` | No | Platform-wide stats |

### Analytics Response Shape (`GET /api/analytics/user/:userId`)
```ts
{
  moodTrend: { date: string; mood: string; energyLevel: number }[];
  mostFrequentMood: string;
  sessionCompletionRate: number;   // 0-100
  totalSessions: number;
  totalRoomsJoined: number;
  currentStreak: number;
  xp: number;
  level: number;
}
```

---

## Real-Time Layer

### Socket.io Events

**Client → Server:**
- `room:join` — join a room (roomId, displayName)
- `room:leave` — leave a room
- `room:message` — send chat message
- `room:reaction` — send emoji reaction
- `room:raise-hand` — request to speak
- `room:lower-hand` — lower hand

**Server → Client:**
- `room:message` — new chat message
- `room:participant-joined` — someone joined
- `room:participant-left` — someone left
- `room:topic-update` — AI updated the topic
- `room:ai-message` — AI host message (silence breaker)
- `room:reaction` — emoji reaction
- `moderation:warning` — warning to the sender

### LiveKit Audio
- Server generates access tokens via LiveKit Server SDK
- Tokens issued per-participant with publish/subscribe permissions
- Room names generated as `vv-{timestamp36}-{random5}`

---

## User Journey

```
Landing Page
    │
    ▼
Sign In (Google / Discord)
    │
    ▼
Onboarding (5 steps)
    │
    ▼
Dashboard ──────────────────────────────────┐
    │                                       │
    ▼ (select mood)                         ▼
Mood Session                            Live Rooms
    │                                       │
    │ Intro                             Browse + Filter
    │ → Music                               │
    │ → Micro-interaction           Create Room (Creator Mode)
    │ → Quote Card                          │
    │ → Outro                           Join Room
    │                               Live Audio + Chat
    ▼ (complete, +25 XP)             Reactions + AI Host
    │                                       │
    └──────────────┬─────────────────────────┘
                   │
              Analytics ←→ Profile
```

---

## Color System

Each mood maps to 7 color tokens:
- `primary` — main mood color
- `secondary` — supporting color
- `accent` — highlight color
- `bg` — deep background
- `text` — text color
- `glow` — rgba glow color for box-shadows
- `gradient` — 135deg gradient string

Applied via CSS custom properties on `[data-mood="X"]` selectors.
Injected by `MoodThemeProvider` in `providers.tsx` based on Zustand mood state.

---

## Scaling Strategy

**Phase 1 (0-500 concurrent):**
- Single server instance
- PostgreSQL on Neon (hosted)
- LiveKit Cloud for audio

**Phase 2 (500-5k concurrent):**
- Add Redis for:
  - Room state cache
  - Message cache
  - Socket.io adapter (multi-instance)
- Horizontal server scaling behind load balancer

**Phase 3 (5k+):**
- Dedicated LiveKit cluster
- Read replicas for analytics queries
- Edge caching for static assets

---

## Environment Setup

All environment variables live in a **single root `.env`** file. Neither app has its own
`.env`. The `dotenv-cli` wrapper ensures Prisma CLI can also read from it.

See `.env.example` for all required variables.

```bash
# Install dependencies
npm install

# Start development (both apps via Turborepo)
npm run dev

# Database (always use npm scripts, never npx prisma directly)
npm run db:generate  --workspace=apps/web
npm run db:push      --workspace=apps/web
npm run db:migrate   --workspace=apps/web
npm run db:studio    --workspace=apps/web

# Build
npm run build
```

### Required Services
- PostgreSQL database (Neon recommended)
- OpenAI API key (or Groq / Gemini — set `AI_PROVIDER`)
- LiveKit Cloud account (or self-hosted)
- Google OAuth app + Discord OAuth app
- NextAuth secret (`openssl rand -base64 32`)

### AI Provider Configuration
```env
AI_PROVIDER=openai          # or: groq, gemini
OPENAI_API_KEY=sk-...
GROQ_API_KEY=gsk_...        # optional, if using groq
GEMINI_API_KEY=...          # optional, if using gemini
```

---

## Testing

The full test suite lives in `tests/` at the monorepo root and is organised as four Jest projects.

### Test Projects

| Project | Pattern | Environment | Timeout |
|---------|---------|-------------|---------|
| `packages` | `tests/packages/**` | node | 5s |
| `server` | `tests/server/**` | node | 5s |
| `web` | `tests/web/**` | jsdom | 5s |
| `integration` | `tests/integration/**` | node | 30s |

### Running Tests

```bash
npm test                      # all 4 projects (from root)
npm run test:packages         # packages only
npm run test:server           # server only
npm run test:web              # web only
npm run test:integration      # integration only
npm run test:coverage         # all with coverage report
npm run test:watch            # watch mode
```

### Test Structure

```
tests/
├── tsconfig.json                        # shared TS config (CommonJS, Node resolution, path aliases)
├── packages/
│   ├── shared-types.test.ts             # type shape + enum contracts
│   ├── mood-colors.test.ts              # MOOD_COLORS map completeness
│   ├── mood-labels.test.ts              # MOOD_LABELS + ROOM_TYPE_LABELS
│   └── ai-prompts.test.ts               # all 5 prompt builders
├── server/
│   ├── middleware/
│   │   ├── auth.test.ts                 # requireAuth / optionalAuth (JWT scenarios)
│   │   ├── error-handler.test.ts        # AppError class + errorHandler middleware
│   │   └── socket-rate-limit.test.ts    # rate limiter with fake timers
│   ├── services/
│   │   └── ai.service.test.ts           # all 5 AI pipelines (mocked ai-client)
│   ├── routes/
│   │   ├── rooms.test.ts
│   │   ├── sessions.test.ts
│   │   ├── analytics.test.ts
│   │   ├── users.test.ts
│   │   ├── moderation.test.ts
│   │   └── livekit.test.ts
│   └── socket/
│       └── handlers.test.ts             # Socket.io event handlers (mock socket/io)
├── web/
│   ├── stores/
│   │   ├── mood-store.test.ts
│   │   ├── user-store.test.ts
│   │   └── room-store.test.ts           # includes 200-message cap test
│   ├── lib/
│   │   └── api-client.test.ts           # all 10 API client functions (mocked fetch)
│   └── auth/
│       └── nextauth.test.ts             # authOptions callbacks
└── integration/
    ├── rooms.integration.test.ts        # full rooms API lifecycle (Prisma mocked)
    ├── sessions.integration.test.ts     # sessions API lifecycle (Prisma + AI mocked)
    └── analytics.integration.test.ts   # analytics API (Prisma mocked)
```

### Key Design Decisions

- **No real I/O in any test.** Prisma, the AI client, and LiveKit are all mocked via `jest.mock()`.
- **Integration tests** use a real Express app assembled in-process with `supertest` — routes, middleware, and error handler are all exercised end-to-end, only the database layer is mocked.
- **`ts-jest`** is used as the transformer for all TypeScript test files. No `ts-node` dependency is required at the root.
- **`jest.config.js`** (CommonJS) is used instead of `jest.config.ts` to avoid needing `ts-node` at the root level.
- **Mock isolation:** tests that override `mockResolvedValueOnce` queues set inside a shared `beforeEach` must call `mockReset()` on the relevant mock before setting new values to avoid queue contamination.

---

## CI/CD

Two GitHub Actions workflows handle automated quality gates.

### `ci.yml` — Main CI (push / PR on any branch)

```
install
  └── type-check (server + web tsc --noEmit)
  └── lint (eslint)
  └── test (matrix: packages | server | web | integration)
       └── build (turbo build)
```

- All steps run on `ubuntu-latest`, Node 20.
- Test matrix uses `fail-fast: false` so all 4 projects report independently.
- Coverage artifacts uploaded for `server` and `packages` (7-day retention).
- Minimal env stubs injected for CI — all tests are fully mocked, no real secrets needed.

### `pr-checks.yml` — PR Quality Gate

- Skips draft PRs.
- Changed-file detection via `dorny/paths-filter` — only reruns affected project tests.
- All 4 test projects run with `--coverage`.
- Coverage artifacts uploaded per PR (14-day retention).
- A `pr-ready` summary job acts as a single required status check for branch protection rules.

### Required Secrets (CI)

No real secrets are required for tests. The following stubs are injected as `env:` in the workflow:

```
NEXTAUTH_SECRET=test-secret
JWT_SECRET=test-secret
DATABASE_URL=postgresql://test:test@localhost/test
AI_PROVIDER=openai
OPENAI_API_KEY=sk-test
LIVEKIT_API_KEY=test
LIVEKIT_API_SECRET=test
LIVEKIT_WS_URL=ws://localhost:7880
```

See `.github/workflows/ci.yml` and `.github/workflows/pr-checks.yml` for workflow configuration.

---

*Last updated: 2026-04-02*
*Version: 0.5.1 — Phase 5 complete (Spotify + YouTube media integration)*

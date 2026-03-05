# VibeVerse — QuickStart Guide

> Get the full stack running locally in under 15 minutes.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Clone & Install](#2-clone--install)
3. [External Services Setup](#3-external-services-setup)
   - [PostgreSQL](#31-postgresql)
   - [OpenAI](#32-openai)
   - [LiveKit](#33-livekit)
   - [Google OAuth](#34-google-oauth)
   - [Discord OAuth](#35-discord-oauth)
4. [Environment Variables](#4-environment-variables)
5. [Database Setup](#5-database-setup)
6. [Running the App](#6-running-the-app)
7. [Individual App Commands](#7-individual-app-commands)
8. [Project Structure at a Glance](#8-project-structure-at-a-glance)
9. [Available Routes](#9-available-routes)
10. [API Reference](#10-api-reference)
11. [Common Issues](#11-common-issues)
12. [Next Steps](#12-next-steps)

---

## 1. Prerequisites

Make sure the following are installed before you begin.

| Tool | Version | Check |
|------|---------|-------|
| Node.js | >= 20.0.0 | `node -v` |
| npm | >= 10.0.0 | `npm -v` |
| Git | any | `git --version` |
| PostgreSQL | >= 15 | `psql --version` |

**Optional (for Phase 2):**
- Redis >= 7 — `redis-server --version`

> **Windows users:** PostgreSQL can be installed via [postgresql.org/download/windows](https://www.postgresql.org/download/windows/) or with `winget install PostgreSQL.PostgreSQL`.
>
> **Mac users:** `brew install postgresql@15 && brew services start postgresql@15`

---

## 2. Clone & Install

```bash
# Clone the repository
git clone <your-repo-url> vibeverse
cd vibeverse

# Install all dependencies for all apps and packages at once
npm install
```

This installs dependencies across:
- `apps/web` — Next.js 14 frontend
- `apps/server` — Express + Socket.io backend
- `packages/shared-types` — shared TypeScript interfaces
- `packages/ui` — mood color system and labels
- `packages/ai-prompts` — OpenAI prompt builder functions

---

## 3. External Services Setup

VibeVerse requires five external services. Set them all up before filling in env vars.

### 3.1 PostgreSQL

Create a local database for VibeVerse:

```bash
# Connect to PostgreSQL
psql -U postgres

# Inside psql:
CREATE DATABASE vibeverse;
CREATE USER vibeverse_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE vibeverse TO vibeverse_user;
\q
```

Your `DATABASE_URL` will be:
```
postgresql://vibeverse_user:yourpassword@localhost:5432/vibeverse
```

---

### 3.2 OpenAI

VibeVerse uses GPT-4o-mini for all 5 AI pipelines (mood sessions, room topics, moderation, room summaries, silence breaker).

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an account or log in
3. Navigate to **API Keys** → **Create new secret key**
4. Copy the key — it starts with `sk-`

> **Cost estimate:** GPT-4o-mini is very cheap. At typical usage, expect < $5/month for a dev environment.

---

### 3.3 LiveKit

LiveKit handles all real-time audio in Vibe Rooms (WebRTC, mic control, speaker permissions).

1. Go to [livekit.io](https://livekit.io) → **Sign up for free**
2. Create a new **Project**
3. From the project dashboard, copy:
   - **API Key** (looks like `APIxxxxxxxx`)
   - **API Secret** (long string)
   - **WebSocket URL** (looks like `wss://your-project.livekit.cloud`)

> **Free tier** is sufficient for development — supports up to 100 concurrent participants.

---

### 3.4 Google OAuth

Used for sign-in via Google account.

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project (or select an existing one)
3. Go to **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth Client ID**
4. Set **Application type** to **Web application**
5. Add `http://localhost:3000/api/auth/callback/google` to **Authorized redirect URIs**
6. Copy the **Client ID** and **Client Secret**

---

### 3.5 Discord OAuth

Used for sign-in via Discord account.

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application**, give it a name
3. Go to **OAuth2** → **General**
4. Add `http://localhost:3000/api/auth/callback/discord` to **Redirects**
5. Copy the **Client ID** and **Client Secret**

---

## 4. Environment Variables

There is **one single `.env` file** at the repo root. Both `apps/web` and `apps/server` read from it automatically — no per-app env files needed.

### Create the root `.env`

```bash
# From the repo root:
cp .env.example .env
```

Then open `.env` and fill in your real values:

```env
# ─── DATABASE ────────────────────────────────────────────────────────────────
DATABASE_URL="postgresql://vibeverse_user:yourpassword@localhost:5432/vibeverse"

# ─── AUTH (NextAuth) ─────────────────────────────────────────────────────────
# Generate a secret:
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
NEXTAUTH_SECRET="paste-your-generated-secret-here"
NEXTAUTH_URL="http://localhost:3000"

GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

DISCORD_CLIENT_ID="your-discord-client-id"
DISCORD_CLIENT_SECRET="your-discord-client-secret"

# ─── OPENAI ──────────────────────────────────────────────────────────────────
OPENAI_API_KEY="sk-your-openai-key"

# ─── LIVEKIT ─────────────────────────────────────────────────────────────────
LIVEKIT_API_KEY="your-livekit-api-key"
LIVEKIT_API_SECRET="your-livekit-api-secret"
LIVEKIT_URL="wss://your-project.livekit.cloud"
NEXT_PUBLIC_LIVEKIT_URL="wss://your-project.livekit.cloud"

# ─── SERVER ──────────────────────────────────────────────────────────────────
PORT="4000"
CLIENT_URL="http://localhost:3000"
NODE_ENV="development"
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

> **How it works under the hood:**
> - `apps/server` — `dotenv` is configured in `src/index.ts` to resolve `../../.env` relative to its working directory (`apps/server/`), pointing to the repo root.
> - `apps/web` — `next.config.js` calls `dotenv` with the same root path before Next.js initializes, making all vars available server-side and baking `NEXT_PUBLIC_` vars in at build time.
>
> You never need to create `apps/web/.env.local` or `apps/server/.env`.

---

## 5. Database Setup

Run Prisma migrations to create all tables in PostgreSQL.

```bash
# From the repo root — these scripts inject the root .env automatically via dotenv-cli
npm run db:generate --workspace=apps/web

# Run migrations (creates all 14 tables)
npm run db:migrate --workspace=apps/web -- --name init
```

> **Why `npm run` instead of `npx prisma`?**
> Prisma CLI is a standalone process that only reads `.env` from its current directory.
> The `db:*` scripts in `apps/web/package.json` use `dotenv-cli` to inject the root `.env`
> before Prisma starts, so `DATABASE_URL` is always visible to it — no per-app `.env` needed.

**What this creates:**

| Table | Purpose |
|-------|---------|
| `User` | Core auth user (managed by NextAuth) |
| `Account` | OAuth provider links (NextAuth) |
| `Session` | Auth sessions (NextAuth) |
| `Profile` | XP, level, streaks, music prefs, personality |
| `MoodHistory` | Per-entry mood log (powers analytics) |
| `MoodSession` | AI-generated 10-min sessions |
| `Room` | Vibe rooms with LiveKit room name |
| `RoomParticipant` | Who joined which room and when |
| `Message` | Chat messages with moderation scores |
| `Report` | User-submitted content reports |
| `Achievement` | Achievement definitions |
| `UserAchievement` | Unlocked achievements per user |
| `Subscription` | Free / Premium tier tracking |
| `Follow` | Social graph (followers / following) |

**Optional — open Prisma Studio** (visual DB browser):

```bash
npm run db:studio --workspace=apps/web
# Opens at http://localhost:5555
```

---

## 6. Running the App

From the **root** of the project, one command starts everything:

```bash
npm run dev
```

Turborepo starts both apps in parallel:

| App | URL | Description |
|-----|-----|-------------|
| Web (Next.js) | `http://localhost:3000` | Frontend |
| Server (Express) | `http://localhost:4000` | Backend API + Socket.io |

> **First time:** It may take 30–60 seconds for Next.js to compile the initial build.

**Verify everything is running:**

```bash
# Check server health
curl http://localhost:4000/health
# Expected: {"status":"ok","timestamp":"..."}

# Open the frontend in your browser
# http://localhost:3000
```

---

## 7. Individual App Commands

If you need to run apps separately (e.g. for debugging):

```bash
# Run only the frontend
cd apps/web
npm run dev        # starts Next.js on port 3000

# Run only the backend
cd apps/server
npm run dev        # starts Express + Socket.io on port 4000

# Build for production (from root)
npm run build

# Type check everything (from root)
npm run type-check

    # Database commands (always use npm run scripts — they inject the root .env)
    npm run db:migrate --workspace=apps/web    # create and run a new migration
    npm run db:push --workspace=apps/web       # push schema without migration history (fast dev)
    npm run db:generate --workspace=apps/web   # regenerate Prisma client after schema changes
    npm run db:studio --workspace=apps/web     # visual database browser at localhost:5555

    # Or cd into apps/web and omit the --workspace flag:
    cd apps/web
    npm run db:migrate      # create and run a new migration
    npm run db:push         # push schema without migration history
    npm run db:generate     # regenerate Prisma client
    npm run db:studio       # visual database browser at localhost:5555
    npm run db:migrate -- --name reset   # DANGER: supply --name as extra arg
```

---

## 8. Project Structure at a Glance

```
vibeverse/
│
├── .env.example                        ← copy to .env and fill in values
├── .env                                ← your actual secrets (gitignored)
├── .gitignore
├── package.json                        ← root workspace + Turborepo scripts
├── turbo.json                          ← Turborepo task pipeline config
├── tsconfig.base.json                  ← shared TypeScript base config
├── QuickStart.md                       ← this file
│
├── _docs/
│   ├── ARCHITECTURE.md                 ← full system architecture reference
│   ├── CHANGELOG.md                    ← version history
│   ├── TESTING.md                      ← test suite documentation (376 tests, 4 projects)
│   ├── CI_CD.md                        ← GitHub Actions workflow documentation
│   └── PLANNING.md                     ← future development phases
│
├── apps/
│   ├── web/                            ← Next.js 14 (App Router)
│   │   ├── next.config.js              ← loads root .env, transpile packages
│   │   ├── tailwind.config.js
│   │   ├── prisma/
│   │   │   └── schema.prisma           ← full DB schema (14 models)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── layout.tsx          ← root layout, Inter font, providers
│   │       │   ├── page.tsx            ← / landing page
│   │       │   ├── onboarding/
│   │       │   │   └── page.tsx        ← /onboarding — 5-step mood profiling
│   │       │   ├── dashboard/
│   │       │   │   └── page.tsx        ← /dashboard — mood selector + live rooms
│   │       │   ├── mood/
│   │       │   │   └── page.tsx        ← /mood — 5-phase session player
│   │       │   ├── rooms/
│   │       │   │   ├── page.tsx        ← /rooms — room browser
│   │       │   │   └── [id]/page.tsx   ← /rooms/:id — live room (chat + audio)
│   │       │   ├── analytics/
│   │       │   │   └── page.tsx        ← /analytics — mood trends + XP
│   │       │   ├── profile/
│   │       │   │   └── page.tsx        ← /profile — XP, level, streak, mood history
│   │       │   ├── auth/
│   │       │   │   ├── signin/page.tsx ← /auth/signin — Google + Discord buttons
│   │       │   │   └── error/page.tsx  ← /auth/error — OAuth error page
│   │       │   └── api/
│   │       │       └── auth/
│   │       │           └── [...nextauth]/
│   │       │               └── route.ts ← NextAuth handler (Google + Discord)
│   │       ├── components/
│   │       │   └── layout/
│   │       │       ├── providers.tsx   ← SessionProvider + MoodThemeProvider
│   │       │       └── NavBar.tsx      ← Shared nav + profile dropdown (all auth'd pages)
│   │       ├── lib/
│   │       │   ├── prisma.ts           ← Prisma singleton (used by NextAuth)
│   │       │   └── api-client.ts       ← typed fetch client for apps/server
│   │       ├── store/
│   │       │   ├── mood-store.ts       ← Zustand: currentMood, energyLevel, sessionId
│   │       │   ├── user-store.ts       ← Zustand: profile, achievements
│   │       │   └── room-store.ts       ← Zustand: room state, messages, chat
│   │       └── types/
│   │           └── next-auth.d.ts      ← type augmentation: session.user.id
│   │
│   └── server/                         ← Express + Socket.io
│       └── src/
│           ├── index.ts                ← entry: loads root .env, all routes, Socket.io
│           ├── routes/
│           │   ├── users.ts            ← GET/PATCH /api/users/me, POST /onboarding
│           │   ├── rooms.ts            ← GET/POST /api/rooms, join/leave
│           │   ├── sessions.ts         ← POST /api/sessions, PATCH complete
│           │   ├── moderation.ts       ← POST /api/moderation/check
│           │   ├── analytics.ts        ← GET /api/analytics/user/:id, /global
│           │   └── livekit.ts          ← POST /api/livekit/token
│           ├── services/
│           │   └── ai.service.ts       ← 5 OpenAI pipeline functions
│           ├── socket/
│           │   └── handlers.ts         ← Socket.io: join, message, reaction, etc.
│           ├── middleware/
│           │   ├── auth.ts             ← requireAuth / optionalAuth (JWT verify)
│           │   ├── error-handler.ts    ← AppError class + global error handler
│           │   └── socket-rate-limit.ts ← per-socket message rate limiter
│           └── lib/
│               ├── prisma.ts           ← Prisma singleton
│               ├── openai.ts           ← OpenAI client + generateJSON/generateText
│               └── livekit.ts          ← LiveKit token builder
│
└── packages/
    ├── shared-types/
    │   └── src/index.ts                ← all TypeScript interfaces (shared across apps)
    ├── ui/
    │   └── src/
    │       ├── mood-colors.ts          ← 10-mood color token system
    │       └── mood-labels.ts          ← mood + room type display labels + emoji
    └── ai-prompts/
        └── src/index.ts                ← 5 OpenAI prompt builder functions
```

---

## 9. Available Routes

### Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Intro with ambient orbs, mood pills, CTAs |
| `/auth/signin` | Sign In | Google + Discord OAuth sign-in page |
| `/auth/error` | Auth Error | OAuth error with descriptive message |
| `/onboarding` | Onboarding | 5-step mood profiling (first visit only) |
| `/dashboard` | Dashboard | Mood selector grid + live rooms preview |
| `/mood?mood=X&energy=Y` | Mood Session | 5-phase 10-minute session player |
| `/rooms` | Room Browser | Filter rooms by mood and type |
| `/rooms/:id` | Live Room | Real-time chat + emoji reactions + audio |
| `/analytics` | Analytics | Mood trends, XP, level, achievements |
| `/profile` | Profile | XP, level, streak, mood history, inline edit |

### Backend API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/health` | — | Server health check |
| `GET` | `/api/users/me` | Required | Get authenticated user + profile |
| `PATCH` | `/api/users/me` | Required | Update display name, username, bio |
| `POST` | `/api/users/onboarding` | Required | Save onboarding data, mark complete |
| `GET` | `/api/users/:id` | Optional | Get public profile |
| `GET` | `/api/rooms` | — | List active rooms (`?mood=X` optional) |
| `GET` | `/api/rooms/:id` | — | Get single room details |
| `POST` | `/api/rooms` | — | Create a new room (AI generates topic) |
| `POST` | `/api/rooms/:id/join` | — | Get LiveKit token to join a room |
| `DELETE` | `/api/rooms/:id/leave` | — | Record participant departure |
| `POST` | `/api/sessions` | — | Generate AI mood session |
| `GET` | `/api/sessions/user/:userId` | — | Get user's session history |
| `PATCH` | `/api/sessions/:id/complete` | — | Mark session complete (+25 XP) |
| `POST` | `/api/moderation/check` | — | Run AI moderation on a message |
| `GET` | `/api/analytics/user/:userId` | — | User mood analytics |
| `GET` | `/api/analytics/global` | — | Platform-wide stats |
| `POST` | `/api/livekit/token` | — | Generate LiveKit access token |

### Socket.io Events

**Client → Server**

| Event | Payload | Description |
|-------|---------|-------------|
| `room:join` | `roomId, displayName` | Join a room |
| `room:leave` | `roomId` | Leave a room |
| `room:message` | `content` | Send a chat message (AI-moderated) |
| `room:reaction` | `emoji` | Send a floating emoji reaction |
| `room:raise-hand` | — | Signal intent to speak |
| `room:lower-hand` | — | Lower raised hand |

**Server → Client**

| Event | Payload | Description |
|-------|---------|-------------|
| `room:message` | `ChatMessage` | New chat message broadcast |
| `room:participant-joined` | `RoomParticipant` | Someone joined the room |
| `room:participant-left` | `userId` | Someone left the room |
| `room:ai-message` | `string` | AI host message (topic, silence breaker) |
| `room:reaction` | `emoji, userId` | Emoji reaction broadcast |
| `moderation:warning` | `reason` | Warning sent to the message sender |

---

## 10. API Reference

### POST `/api/sessions` — Generate a Mood Session

```json
// Request body
{
  "userId": "user_abc123",
  "mood": "lonely",
  "energyLevel": 2,
  "musicPreferences": ["lofi", "ambient"]
}

// Response 201
{
  "session": {
    "id": "clxyz...",
    "title": "You're Not the Only One Awake",
    "themeColor": "#6366F1",
    "encouragementMessage": "You don't have to perform right now. Just exist.",
    "aiIntro": "There are more people awake right now...",
    "contentJson": {
      "microInteraction": { "type": "breathing", "title": "4-7-8 Breathing", "durationSeconds": 90 },
      "quoteCard": { "quote": "...", "author": "Goethe", "theme": "solitude" }
    }
  }
}
```

### POST `/api/rooms` — Create a Room

```json
// Request body
{
  "name": "Late Night Lonely 2AM",
  "type": "vent",
  "moodTag": "lonely",
  "energyLevel": "low",
  "maxParticipants": 50
}

// Response 201
{
  "room": {
    "id": "clxyz...",
    "name": "Late Night Lonely 2AM",
    "aiTopic": "What's one thing you wish someone understood about you?",
    "aiFollowUps": ["Tell us more...", "Has anyone else felt this?"],
    "livekitRoomName": "vv-m5kzr9-abc12",
    "isActive": true
  }
}
```

### POST `/api/rooms/:id/join` — Join a Room

```json
// Request body
{
  "userId": "user_abc123",
  "displayName": "Anonymous_X7K2",
  "canSpeak": false
}

// Response 200
{
  "livekitToken": "eyJhbGciOiJIUzI1NiJ9...",
  "room": { "id": "...", "name": "...", "aiTopic": "...", ... }
}
```

### GET `/api/users/me` — Get Authenticated User

```
Authorization: Bearer <nextauth-jwt>
```

```json
// Response 200
{
  "user": {
    "id": "...",
    "name": "Alex",
    "email": "alex@example.com",
    "profile": {
      "username": "alex_vibe",
      "xp": 275,
      "level": 3,
      "currentStreak": 5,
      "onboardingComplete": true
    },
    "achievements": [...]
  }
}
```

### POST `/api/users/onboarding` — Save Onboarding Data

```
Authorization: Bearer <nextauth-jwt>
```

```json
// Request body
{
  "initialMood": "anxious",
  "energyLevel": 2,
  "personalityType": "introvert",
  "musicGenres": ["lofi", "classical"],
  "copingStrategies": ["breathing", "journaling"]
}

// Response 200
{ "success": true }
```

### GET `/api/analytics/user/:userId`

```json
// Response 200
{
  "moodTrend": [
    { "date": "2026-03-01", "mood": "anxious", "energyLevel": 2 },
    { "date": "2026-03-02", "mood": "calm", "energyLevel": 3 }
  ],
  "mostFrequentMood": "calm",
  "sessionCompletionRate": 80,
  "totalSessions": 10,
  "totalRoomsJoined": 4,
  "currentStreak": 5,
  "xp": 275,
  "level": 3
}
```

---

## 11. Common Issues

**`Cannot connect to database`**
- Verify PostgreSQL is running: `pg_isready` or `brew services list | grep postgresql`
- Double-check `DATABASE_URL` in the root `.env`
- Ensure the database and user exist: `psql -U postgres -c "\l"`

**`Prisma Client not generated`**
```bash
npm run db:generate --workspace=apps/web
```

**`DATABASE_URL not found` when running Prisma**
- Always use `npm run db:*` scripts, never `npx prisma ...` directly from `apps/web/`
- The `db:*` scripts use `dotenv-cli` to inject the root `.env` before Prisma starts

**`NEXTAUTH_SECRET is missing`**
Generate one and add it to the root `.env`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**`OAuth sign-in fails / redirect mismatch`**
- Make sure your Google/Discord OAuth app has the exact callback URL registered:
  - Google: `http://localhost:3000/api/auth/callback/google`
  - Discord: `http://localhost:3000/api/auth/callback/discord`
- Verify `NEXTAUTH_URL=http://localhost:3000` in root `.env`

**`LiveKit token error`**
- Check `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` are set in the root `.env`
- Ensure your LiveKit project is active at livekit.io

**`OpenAI API error / quota exceeded`**
- Verify `OPENAI_API_KEY` is valid and has credits
- The app uses `gpt-4o-mini` — check usage at platform.openai.com/usage

**`401 Unauthorized from /api/users/me`**
- The request is missing the `Authorization: Bearer <token>` header
- On the frontend, make sure you're passing the session token from `useSession()` via the `api-client.ts` helper

**`Port already in use`**
```bash
# Kill process on port 3000
npx kill-port 3000

# Kill process on port 4000
npx kill-port 4000
```

**`turbo: command not found`**
```bash
npm install -g turbo
# or use npx:
npx turbo run dev
```

**`Module not found: @vibeverse/...`**
Run `npm install` from the repo root — workspace symlinks must be established first.

**`env vars are undefined in apps/server`**
- Make sure you are running `npm run dev` from inside `apps/server/` or via Turborepo from the root — `process.cwd()` must be `apps/server/`
- Do not use `node dist/index.js` from the repo root; always run from `apps/server/`

---

## 12. Next Steps

### Already done
- [x] Full monorepo scaffold (Turborepo, shared packages)
- [x] Next.js 14 App Router frontend (9 pages: landing, onboarding, dashboard, mood, rooms, live room, analytics, profile, auth)
- [x] Express + Socket.io backend (6 route groups, full Socket lifecycle)
- [x] Prisma schema (14 models, PostgreSQL)
- [x] NextAuth with Google + Discord OAuth
- [x] Auth middleware on the server (`requireAuth` / `optionalAuth`)
- [x] User routes (`/api/users/me`, onboarding, public profile)
- [x] Real API calls wired to all pages (dashboard, mood session, rooms, analytics, profile)
- [x] Single root `.env` — no per-app env files needed
- [x] Prisma CLI `DATABASE_URL` fix via `dotenv-cli` (`npm run db:*` scripts)
- [x] Auth fixes (Suspense boundaries, NextAuth signIn callback, env forwarding)
- [x] Shared `NavBar` component with profile dropdown across all authenticated pages
- [x] Profile page (`/profile`) — XP, level, streak, dominant mood, mood history grid
- [x] Creator Mode — Create Room modal on `/rooms` page (name, type, mood, private toggle)
- [x] Multi-provider AI client (OpenAI / Groq / Gemini via `AI_PROVIDER`)
- [x] **376-test Jest suite** across 23 test files in 4 projects (packages, server, web, integration)
- [x] GitHub Actions CI/CD (`ci.yml` full pipeline + `pr-checks.yml` PR quality gate)
- [x] `package-lock.json` committed and in sync with `package.json`

### Up next (Phase 5 — Media Embeds)
- [ ] **Spotify embed** — search tracks by mood via Spotify Web API, render iframes in the session player
- [ ] **YouTube embed** — search short clips by mood keyword via YouTube Data API
- [ ] New server routes: `GET /api/media/spotify?mood=` and `GET /api/media/youtube?mood=`

### Phase 6 — Redis & Real-Time Scaling
- [ ] **Redis adapter** — add `@socket.io/redis-adapter` for multi-instance Socket.io
- [ ] **Redis room state cache** — cache active participant lists and last N messages per room

### Phase 7 — Achievement System
- [ ] Achievement unlock trigger service (first_session, streaks, room milestones, mood explorer)
- [ ] Socket event `achievements:unlocked` pushed to client on unlock
- [ ] Achievement toast notification in frontend

### Phase 8 — Room Summary & Post-Room Experience
- [ ] Auto-generate room summary when room ends (call Pipeline 4)
- [ ] Post-room summary page `/rooms/:id/summary`

### Phase 9+ — Future
- [ ] Admin moderation dashboard (role-gated `/admin` page)
- [ ] Social graph UI (follow/unfollow, follower feeds)
- [ ] AI Voice Host (LiveKit Agents SDK)
- [ ] Premium subscription (Stripe)
- [ ] Push notifications (Web Push API)
- [ ] E2E tests (Playwright) + Codecov coverage badges
- [ ] Deployment config (Vercel / Railway / Docker Compose)

> See `_docs/PLANNING.md` for full detail on every planned phase.

---

## Quick Reference Card

```bash
# 1. Clone and install
git clone <repo> vibeverse && cd vibeverse && npm install

# 2. Set up environment (ONE file at the repo root)
cp .env.example .env
# Open .env and fill in: DATABASE_URL, NEXTAUTH_SECRET,
# GOOGLE_CLIENT_ID/SECRET, DISCORD_CLIENT_ID/SECRET,
# OPENAI_API_KEY, LIVEKIT_*, NEXT_PUBLIC_API_URL

# 3. Set up the database
npm run db:migrate --workspace=apps/web -- --name init

# 4. Run everything
npm run dev
# Web:    http://localhost:3000
# Server: http://localhost:4000
# Health: curl http://localhost:4000/health

# 5. (Optional) Visual DB browser
npm run db:studio --workspace=apps/web
# Opens at http://localhost:5555
```

---

*QuickStart version 0.4.2 — matches VibeVerse v0.4.2 (commit `2b0b1a0`)*

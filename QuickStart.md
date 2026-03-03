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
4. [Environment Variables](#4-environment-variables)
   - [Web App (.env.local)](#41-web-app--appswebenvlocal)
   - [Server (.env)](#42-server--appsseverenv)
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
- `apps/web` — Next.js frontend
- `apps/server` — Express backend
- `packages/shared-types` — shared TypeScript types
- `packages/ui` — mood color system
- `packages/ai-prompts` — OpenAI prompt builders

---

## 3. External Services Setup

VibeVerse requires three external services. Set them up before configuring env vars.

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

## 4. Environment Variables

There are **two separate `.env` files** — one for each app.

### 4.1 Web App — `apps/web/.env.local`

Create the file:

```bash
# From the root of the project:
cp .env.example apps/web/.env.local
```

Then edit `apps/web/.env.local`:

```env
# ─── DATABASE ────────────────────────────────────────────────
DATABASE_URL="postgresql://vibeverse_user:yourpassword@localhost:5432/vibeverse"

# ─── AUTH (NextAuth) ─────────────────────────────────────────
# Generate a secret: run this in your terminal:
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
NEXTAUTH_SECRET="paste-your-generated-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# ─── OPENAI ──────────────────────────────────────────────────
OPENAI_API_KEY="sk-your-openai-key"

# ─── LIVEKIT ─────────────────────────────────────────────────
LIVEKIT_API_KEY="your-livekit-api-key"
LIVEKIT_API_SECRET="your-livekit-api-secret"
LIVEKIT_URL="wss://your-project.livekit.cloud"
NEXT_PUBLIC_LIVEKIT_URL="wss://your-project.livekit.cloud"
```

---

### 4.2 Server — `apps/server/.env`

Create the file:

```bash
cp .env.example apps/server/.env
```

Then edit `apps/server/.env`:

```env
# ─── DATABASE ────────────────────────────────────────────────
DATABASE_URL="postgresql://vibeverse_user:yourpassword@localhost:5432/vibeverse"

# ─── OPENAI ──────────────────────────────────────────────────
OPENAI_API_KEY="sk-your-openai-key"

# ─── LIVEKIT ─────────────────────────────────────────────────
LIVEKIT_API_KEY="your-livekit-api-key"
LIVEKIT_API_SECRET="your-livekit-api-secret"
LIVEKIT_URL="wss://your-project.livekit.cloud"

# ─── SERVER ──────────────────────────────────────────────────
PORT=4000
CLIENT_URL="http://localhost:3000"
NODE_ENV="development"
```

> **Important:** Both apps need `DATABASE_URL` and `OPENAI_API_KEY` because Prisma runs from `apps/web` and the AI service runs from `apps/server`.

---

## 5. Database Setup

Run Prisma migrations to create all tables in PostgreSQL.

```bash
# Navigate to the web app (where the Prisma schema lives)
cd apps/web

# Generate the Prisma client
npx prisma generate

# Run migrations (creates all 14 tables)
npx prisma migrate dev --name init

# Go back to root
cd ../..
```

**What this creates:**

| Table | Purpose |
|-------|---------|
| `User` | Core auth user |
| `Profile` | XP, level, music prefs, personality |
| `Account` | OAuth providers (NextAuth) |
| `Session` | Auth sessions (NextAuth) |
| `MoodHistory` | Per-entry mood log |
| `MoodSession` | AI-generated 10-min sessions |
| `Room` | Vibe rooms with LiveKit room name |
| `RoomParticipant` | Who joined which room |
| `Message` | Chat messages + moderation scores |
| `Report` | User reports |
| `Achievement` | Achievement definitions |
| `UserAchievement` | Unlocked achievements per user |
| `Subscription` | Free / Premium tier |
| `Follow` | Social graph (followers/following) |

**Optional — open Prisma Studio** (visual DB browser):

```bash
cd apps/web
npx prisma studio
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

# Check frontend
# Open http://localhost:3000 in your browser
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

# Build for production
npm run build      # from root — builds both apps

# Type check everything
npm run type-check # from root

# Database commands (from apps/web)
cd apps/web
npx prisma migrate dev    # create/run new migrations
npx prisma db push        # push schema without migration history
npx prisma generate       # regenerate Prisma client after schema changes
npx prisma studio         # visual database browser at localhost:5555
npx prisma migrate reset  # DANGER: wipe and recreate all tables
```

---

## 8. Project Structure at a Glance

```
vibeverse/
│
├── apps/
│   ├── web/                        # Next.js 14 (App Router)
│   │   ├── prisma/
│   │   │   └── schema.prisma       # Full database schema (14 models)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── page.tsx                # / — Landing page
│   │       │   ├── onboarding/page.tsx     # /onboarding — 5-step setup
│   │       │   ├── dashboard/page.tsx      # /dashboard — Mood hub
│   │       │   ├── mood/page.tsx           # /mood — 10-min session player
│   │       │   ├── rooms/page.tsx          # /rooms — Room browser
│   │       │   ├── rooms/[id]/page.tsx     # /rooms/:id — Live room
│   │       │   └── analytics/page.tsx      # /analytics — Mood analytics
│   │       ├── components/
│   │       │   └── layout/providers.tsx    # Session + mood theme provider
│   │       └── store/
│   │           ├── mood-store.ts           # Zustand: current mood, session
│   │           ├── user-store.ts           # Zustand: profile, achievements
│   │           └── room-store.ts           # Zustand: room, messages, chat
│   │
│   └── server/                     # Express + Socket.io
│       └── src/
│           ├── index.ts            # Entry point
│           ├── routes/
│           │   ├── rooms.ts        # GET/POST /api/rooms
│           │   ├── sessions.ts     # POST /api/sessions
│           │   ├── moderation.ts   # POST /api/moderation/check
│           │   ├── analytics.ts    # GET /api/analytics/user/:id
│           │   └── livekit.ts      # POST /api/livekit/token
│           ├── services/
│           │   └── ai.service.ts   # All 5 OpenAI pipelines
│           ├── socket/
│           │   └── handlers.ts     # Socket.io event handlers
│           ├── middleware/
│           │   ├── error-handler.ts
│           │   └── socket-rate-limit.ts
│           └── lib/
│               ├── prisma.ts       # Prisma singleton
│               ├── openai.ts       # OpenAI client + helpers
│               └── livekit.ts      # LiveKit token builder
│
├── packages/
│   ├── shared-types/src/index.ts   # All TypeScript interfaces (shared)
│   ├── ui/src/
│   │   ├── mood-colors.ts          # 10-mood color system
│   │   └── mood-labels.ts          # Mood + room type display labels
│   └── ai-prompts/src/index.ts     # 5 OpenAI prompt builder functions
│
├── _docs/
│   ├── ARCHITECTURE.md             # Full system architecture reference
│   └── CHANGELOG.md                # Version history
│
├── .env.example                    # Environment variable template
├── .gitignore
├── package.json                    # Root workspace + Turborepo scripts
├── tsconfig.base.json              # Shared TypeScript config
└── turbo.json                      # Turborepo task pipeline config
```

---

## 9. Available Routes

### Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Intro page with mood pills and CTAs |
| `/onboarding` | Onboarding | 5-step mood profiling (first visit) |
| `/dashboard` | Dashboard | Mood selector + live rooms preview |
| `/mood?mood=X&energy=Y` | Mood Session | 5-phase 10-minute session player |
| `/rooms` | Room Browser | Filter rooms by mood and type |
| `/rooms/:id` | Live Room | Real-time audio + chat |
| `/analytics` | Analytics | Mood trends, XP, achievements |

### Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |
| `GET` | `/api/rooms` | List active rooms (optional `?mood=X`) |
| `GET` | `/api/rooms/:id` | Get single room details |
| `POST` | `/api/rooms` | Create a new room |
| `POST` | `/api/rooms/:id/join` | Get LiveKit token to join room |
| `DELETE` | `/api/rooms/:id/leave` | Record participant departure |
| `POST` | `/api/sessions` | Generate AI mood session |
| `GET` | `/api/sessions/user/:userId` | Get user's session history |
| `PATCH` | `/api/sessions/:id/complete` | Mark session complete (+25 XP) |
| `POST` | `/api/moderation/check` | Run AI moderation on a message |
| `GET` | `/api/analytics/user/:userId` | Get user's analytics |
| `GET` | `/api/analytics/global` | Platform-wide stats |
| `POST` | `/api/livekit/token` | Generate LiveKit access token |

### Socket.io Events

**Client → Server**

| Event | Payload | Description |
|-------|---------|-------------|
| `room:join` | `roomId, displayName` | Join a room |
| `room:leave` | `roomId` | Leave a room |
| `room:message` | `content` | Send a chat message |
| `room:reaction` | `emoji` | Send an emoji reaction |
| `room:raise-hand` | — | Signal intent to speak |
| `room:lower-hand` | — | Lower raised hand |

**Server → Client**

| Event | Payload | Description |
|-------|---------|-------------|
| `room:message` | `ChatMessage` | New chat message |
| `room:participant-joined` | `RoomParticipant` | Someone joined |
| `room:participant-left` | `userId` | Someone left |
| `room:ai-message` | `string` | AI host message |
| `room:reaction` | `emoji, userId` | Emoji reaction |
| `moderation:warning` | `reason` | Warning to the sender |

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

// Response
{
  "session": {
    "id": "clxyz...",
    "title": "You're Not the Only One Awake",
    "themeColor": "#6366F1",
    "encouragementMessage": "You don't have to perform right now. Just exist.",
    "aiIntro": "There are more people awake right now...",
    "contentJson": {
      "microInteraction": { "type": "breathing", ... },
      "quoteCard": { "quote": "...", "author": "...", "theme": "solitude" }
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

// Response
{
  "room": {
    "id": "clxyz...",
    "name": "Late Night Lonely 2AM",
    "aiTopic": "What's one thing you wish someone understood about you?",
    "livekitRoomName": "vv-m5kzr9-abc12",
    ...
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

// Response
{
  "livekitToken": "eyJhbGciOiJIUzI1NiJ9...",
  "room": { ... }
}
```

---

## 11. Common Issues

**`Cannot connect to database`**
- Verify PostgreSQL is running: `pg_isready` or `brew services list | grep postgresql`
- Double-check `DATABASE_URL` in both `.env` files
- Ensure the database and user exist: `psql -U postgres -c "\l"`

**`Prisma Client not generated`**
```bash
cd apps/web && npx prisma generate
```

**`NEXTAUTH_SECRET is missing`**
Generate one and add it to `apps/web/.env.local`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**`LiveKit token error`**
- Check `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` are both set in `apps/server/.env`
- Ensure your LiveKit project is active on livekit.io dashboard

**`OpenAI API error / quota exceeded`**
- Verify `OPENAI_API_KEY` is valid and has credits
- The app uses `gpt-4o-mini` — check usage at platform.openai.com/usage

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
Run `npm install` from the root — workspace symlinks need to be established first.

---

## 12. Next Steps

Once the app is running, here's what to work on next:

### Immediate (to make it fully functional)
- [ ] **NextAuth providers** — add Google/Discord OAuth in `apps/web/src/app/api/auth/[...nextauth]/route.ts`
- [ ] **Spotify embed integration** — use Spotify Web API to search tracks by mood and render iframes
- [ ] **YouTube embed** — use YouTube Data API to find short clips by mood keyword
- [ ] **Real session API calls** — replace mock data in `apps/web/src/app/mood/page.tsx` with `POST /api/sessions`

### Phase 2 (scale)
- [ ] **Redis adapter** — add `@socket.io/redis-adapter` for multi-instance Socket.io
- [ ] **Redis room state cache** — cache active room participant lists
- [ ] **Background job queue** — use BullMQ for async room summary generation

### Phase 3 (features)
- [ ] **Creator Mode** — custom mood packs, private room creation, event hosting
- [ ] **AI Voice Host** — LiveKit Agents SDK for a voice-driven room host
- [ ] **Premium subscription** — Stripe integration for the premium tier
- [ ] **Push notifications** — notify users when a friend joins a room

---

## Quick Reference Card

```bash
# Clone and install
git clone <repo> vibeverse && cd vibeverse && npm install

# Set up env files
cp .env.example apps/web/.env.local
cp .env.example apps/server/.env
# → fill in DATABASE_URL, OPENAI_API_KEY, LIVEKIT_*, NEXTAUTH_SECRET

# Set up database
cd apps/web && npx prisma migrate dev --name init && cd ../..

# Run everything
npm run dev

# Web:    http://localhost:3000
# Server: http://localhost:4000
# DB UI:  cd apps/web && npx prisma studio  →  http://localhost:5555
```

---

*QuickStart version 0.1.0 — matches VibeVerse build commit `4250278`*

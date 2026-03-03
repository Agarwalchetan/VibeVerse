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
- **Framer Motion** for transitions
- **Zustand** for state (mood, user, room stores)
- **LiveKit client SDK** for audio
- **Socket.io client** for real-time chat
- **Recharts** for analytics visualizations

### Backend: `/apps/server`
- **Node.js + Express** REST API
- **Socket.io** for room lifecycle + chat
- **LiveKit Server SDK** for audio room tokens
- **OpenAI GPT-4o-mini** for all AI pipelines
- **Prisma ORM** connected to PostgreSQL

### Database
- **PostgreSQL** via Prisma
- 11 core tables (see Database Schema section)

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
│   │   │   │   ├── rooms/page.tsx             # Room browser
│   │   │   │   ├── rooms/[id]/page.tsx        # Live room
│   │   │   │   └── analytics/page.tsx         # Mood analytics
│   │   │   ├── components/
│   │   │   │   └── layout/providers.tsx       # Session + theme provider
│   │   │   ├── store/
│   │   │   │   ├── mood-store.ts              # Zustand mood state
│   │   │   │   ├── user-store.ts              # Zustand user state
│   │   │   │   └── room-store.ts              # Zustand room state
│   │   │   └── app/globals.css               # Mood CSS variables
│   │   └── prisma/schema.prisma              # Full DB schema
│   │
│   └── server/                # Express + Socket.io backend
│       └── src/
│           ├── index.ts                       # Server entry
│           ├── routes/
│           │   ├── rooms.ts                   # Room CRUD + join
│           │   ├── sessions.ts                # Mood session generation
│           │   ├── moderation.ts              # AI moderation endpoint
│           │   ├── analytics.ts               # User + global analytics
│           │   └── livekit.ts                 # LiveKit token generation
│           ├── services/
│           │   └── ai.service.ts              # All 4 AI pipelines
│           ├── socket/
│           │   └── handlers.ts                # Socket.io event handlers
│           ├── middleware/
│           │   ├── error-handler.ts           # Global error handler
│           │   └── socket-rate-limit.ts       # Per-socket rate limiting
│           └── lib/
│               ├── prisma.ts                  # Prisma client singleton
│               ├── openai.ts                  # OpenAI client + helpers
│               └── livekit.ts                 # LiveKit token builder
│
└── packages/
    ├── shared-types/src/index.ts              # All TypeScript interfaces
    ├── ui/src/
    │   ├── mood-colors.ts                     # 10-mood color system
    │   └── mood-labels.ts                     # Mood + room type labels
    └── ai-prompts/src/index.ts                # 5 prompt builders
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

### C. Vibe Rooms
- 5 types: AI DJ, Vent, Debate, Storytelling, LoFi Chill
- Features: live audio (LiveKit), real-time chat (Socket.io), reactions, raise hand, AI topic
- AI generates opening question + 3 follow-up prompts per room
- Silence breaker: 90s of inactivity → AI sends a re-engagement message

### D. Analytics Dashboard
- Energy trend chart (7 days)
- Mood frequency bar chart
- Session stats (total, completion rate)
- XP + level progress bar
- Achievement grid (6 achievements, unlockable)

### E. Safety Layer
- All messages pass through OpenAI moderation
- Risk score 0-1 → action: allow / warn / mute / remove / flag
- Socket-level rate limiting (5 messages / 5s)
- Shadow ban support in DB (isShadowBanned field)
- Report system (Message → Report → Admin review)

---

## AI Layer

### Pipeline 1: Mood Session Generator
**Input:** mood, energy level, user history, time of day, music preferences
**Output:** title, themeColor, encouragementMessage, aiIntro, microInteraction, quoteCard
**Model:** GPT-4o-mini, JSON mode, temp 0.8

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
| `User` | Auth user (NextAuth compatible) |
| `Profile` | Extended user data, XP, level, settings |
| `Account` | OAuth accounts (NextAuth) |
| `Session` | Auth sessions (NextAuth) |
| `MoodHistory` | Per-entry mood log |
| `MoodSession` | Generated 10-min sessions with AI content |
| `Room` | Vibe rooms (type, mood, topic, LiveKit room name) |
| `RoomParticipant` | Who joined which room, when |
| `Message` | Chat messages with moderation scores |
| `Report` | User reports on messages |
| `Achievement` | Achievement definitions |
| `UserAchievement` | Unlocked achievements per user |
| `Subscription` | Free / Premium tier |
| `Follow` | Social graph |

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
- `room:ai-message` — AI host message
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
Onboarding (5 steps)
    │
    ▼
Dashboard ──────────────────────────────────┐
    │                                       │
    ▼ (select mood)                         ▼
Mood Session                            Live Rooms
    │                                       │
    │ Intro                             Browse Rooms
    │ → Music                               │
    │ → Micro-interaction               Join Room
    │ → Quote Card                          │
    │ → Outro                       Live Audio + Chat
    │                                   Reactions
    ▼ (complete, +25 XP)             AI Host Messages
    │                                       │
    └────────────────► Analytics Dashboard ◄┘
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
- PostgreSQL on managed service (Railway/Supabase)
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

See `.env.example` for all required variables.

```bash
# Install dependencies
npm install

# Start development
npm run dev

# Database
cd apps/web && npx prisma migrate dev
cd apps/web && npx prisma db push

# Build
npm run build
```

Required services:
- PostgreSQL database
- OpenAI API key (GPT-4o-mini)
- LiveKit Cloud account (or self-hosted)
- NextAuth secret

---

*Last updated: 2026-03-04*
*Version: 0.1.0 — Initial Build*

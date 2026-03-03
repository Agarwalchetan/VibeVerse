# VibeVerse — AI Session Memory

> Last updated: 2026-03-04
> Branch: main
> Latest commit: 2a938c2

---

## Project Goal

Build **VibeVerse** — a full-stack, emotion-driven social entertainment platform — from scratch, fully documented, with git commits at every step (no push).

Users select their current mood and receive:
- Personalized AI-generated content sessions (5-phase player)
- Live audio social rooms grouped by emotion (Vibe Rooms)

---

## Constraints & Rules

- **Git commit at every step** — commit only, DO NOT push
- **Document everything** in `_docs/` folder
- **Single root `.env`** — both apps read from it, no per-app env files
- **AI model:** `gpt-4o-mini` with `response_format: json_object`
- **Platform vibe:** Hybrid Calm + Hype (mood-adaptive UI)

---

## Tech Stack (fixed)

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), Tailwind CSS, Framer Motion, Zustand, LiveKit client |
| Backend | Node.js Express, Socket.io, LiveKit Server SDK, OpenAI API |
| Database | PostgreSQL + Prisma |
| Monorepo | Turborepo with `apps/web`, `apps/server`, `packages/` |
| Auth | NextAuth v4, Google + Discord OAuth, `@auth/prisma-adapter`, JWT strategy |
| AI | OpenAI `gpt-4o-mini`, `response_format: json_object` |

---

## Environment

- **Working directory:** `D:\Codes\Projects\VibeVerse\`
- **Platform:** Windows (CRLF line ending warnings on commit — normal, non-blocking)
- **Git branch:** `main`
- **Remote:** exists, no push done
- **Turbo:** globally installed (`turbo@2.8.12`)
- **Database:** Neon (hosted PostgreSQL) — NOT localhost

---

## Single Root `.env` Architecture

Both apps load from one `.env` at the repo root. Never create per-app `.env` files.

| App | How it loads root `.env` |
|-----|--------------------------|
| `apps/server` | `dotenv` with `resolve(process.cwd(), "../../.env")` in `src/index.ts` — works because Turborepo sets CWD to `apps/server/` |
| `apps/web` | `dotenv` with `resolve(__dirname, "../../.env")` at top of `next.config.js`; `NEXT_PUBLIC_` vars forwarded via `env` key |
| Prisma CLI | `dotenv-cli` wrapper in all `db:*` scripts — e.g. `dotenv -e ../../.env -- prisma generate` |

### Neon-specific: two DATABASE URLs required

Neon pooler blocks migration DDL. Prisma `datasource` uses both:
```
DATABASE_URL  → pooler URL (runtime queries) — has -pooler. in hostname
DIRECT_URL    → direct URL (migrations)       — no -pooler. in hostname
```
Both need `?sslmode=require&channel_binding=require`.

`prisma/schema.prisma` datasource block:
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

---

## Commit History

| Hash | Description |
|------|-------------|
| `e0e9b9a` | Getting Started |
| `4250278` | feat: initial VibeVerse monorepo scaffold |
| `6e41b4c` | feat: add auth (NextAuth + Google/Discord), user API routes, and wire real API calls to frontend |
| `224aee7` | chore: single root .env for both apps |
| `48afc41` | docs: update QuickStart.md to v0.2.0 |
| `53f3503` | fix: inject root .env into Prisma CLI via dotenv-cli |
| `2a938c2` | fix: add directUrl to Prisma datasource for Neon compatibility |

---

## What Has Been Built

### packages/shared-types
- All TypeScript interfaces: MoodType, EnergyLevel, UserProfile, OnboardingData, MoodSession, Room, RoomParticipant, ChatMessage, all AI types, Analytics, Achievements, Socket event maps

### packages/ui
- `mood-colors.ts` — color tokens for 10 moods
- `mood-labels.ts` — emoji + label + description per mood

### packages/ai-prompts
- 5 prompt builder functions: `buildMoodSessionPrompt`, `buildRoomTopicPrompt`, `buildModerationPrompt`, `buildRoomSummaryPrompt`, `buildSilenceBreakerPrompt`

### apps/web — Pages

| Route | File | Status |
|-------|------|--------|
| `/` | `app/page.tsx` | Done — landing, ambient orbs, mood pills, CTAs |
| `/auth/signin` | `app/auth/signin/page.tsx` | Done — Google + Discord buttons |
| `/auth/error` | `app/auth/error/page.tsx` | Done — OAuth error display |
| `/onboarding` | `app/onboarding/page.tsx` | Done — 5-step Framer Motion flow |
| `/dashboard` | `app/dashboard/page.tsx` | Done — real API + skeleton + fallback |
| `/mood` | `app/mood/page.tsx` | Done — real AI session + mock fallback |
| `/rooms` | `app/rooms/page.tsx` | Done — real API + mood filter + fallback |
| `/rooms/[id]` | `app/rooms/[id]/page.tsx` | Done — Socket.io chat, emoji, hand raise |
| `/analytics` | `app/analytics/page.tsx` | **Mock data only — API not wired yet** |

### apps/web — Other Files
- `next.config.js` — loads root `.env`, transpile packages
- `tailwind.config.js` — extended with vibe tokens and animations
- `globals.css` — full mood-adaptive CSS custom properties (`[data-mood="X"]` for 10 moods)
- `app/layout.tsx` — Inter font, providers
- `app/api/auth/[...nextauth]/route.ts` — NextAuth handler, Google+Discord, PrismaAdapter, JWT
- `components/layout/providers.tsx` — SessionProvider + MoodThemeProvider
- `lib/prisma.ts` — Prisma singleton (used by NextAuth adapter)
- `lib/api-client.ts` — typed fetch client for all server endpoints
- `store/mood-store.ts` — Zustand: currentMood, energyLevel, sessionId
- `store/user-store.ts` — Zustand: profile, achievements
- `store/room-store.ts` — Zustand: room state, messages, chat
- `types/next-auth.d.ts` — type augmentation: `session.user.id`
- `prisma/schema.prisma` — 14 models, all enums, all relations, directUrl set

### apps/server — Routes

| File | Endpoints |
|------|-----------|
| `routes/users.ts` | GET/PATCH `/api/users/me`, POST `/api/users/onboarding`, GET `/api/users/:id` |
| `routes/rooms.ts` | GET/POST `/api/rooms`, join/leave |
| `routes/sessions.ts` | POST `/api/sessions`, PATCH complete |
| `routes/moderation.ts` | POST `/api/moderation/check` |
| `routes/analytics.ts` | GET `/api/analytics/user/:id`, `/global` |
| `routes/livekit.ts` | POST `/api/livekit/token` |

### apps/server — Other Files
- `src/index.ts` — Express entry, loads root `.env`, CORS, Helmet, Morgan, rate limiter, Socket.io
- `src/lib/prisma.ts`, `openai.ts`, `livekit.ts`
- `src/services/ai.service.ts` — 5 AI pipeline functions
- `src/socket/handlers.ts` — full Socket.io lifecycle + 90s silence timer
- `src/middleware/auth.ts` — `requireAuth` / `optionalAuth` (JWT verify with `NEXTAUTH_SECRET`)
- `src/middleware/error-handler.ts` — AppError class + global error handler
- `src/middleware/socket-rate-limit.ts` — per-socket 5 messages/5s

### Auth Details
- NextAuth JWT strategy: `userId` forwarded via `jwt` and `session` callbacks
- Server `requireAuth` middleware verifies NextAuth JWTs using `jsonwebtoken` + `NEXTAUTH_SECRET`
- Auto-creates `Profile` row on first sign-in

### Prisma Schema — 14 Models
User, Account, Session, Profile, MoodHistory, MoodSession, Room, RoomParticipant, Message, Report, Achievement, UserAchievement, Subscription, Follow

### db:* Scripts (apps/web/package.json)
```json
"db:generate": "dotenv -e ../../.env -- prisma generate",
"db:migrate":  "dotenv -e ../../.env -- prisma migrate dev",
"db:push":     "dotenv -e ../../.env -- prisma db push",
"db:studio":   "dotenv -e ../../.env -- prisma studio"
```
Usage: `npm run db:migrate --workspace=apps/web -- --name init`

---

## Current State

- `db:generate` works (confirmed working in last session)
- `db:migrate` fails — user needs to set correct `DATABASE_URL` + `DIRECT_URL` in root `.env`
- Schema has `directUrl` set — ready once `.env` is filled correctly
- **Migration has NOT been run yet** — database tables do not exist yet

---

## Remaining Work (in priority order)

### Immediate blocker
- [ ] User must set `DATABASE_URL` (Neon pooler) and `DIRECT_URL` (Neon direct) in root `.env`
- [ ] Run `npm run db:migrate --workspace=apps/web -- --name init` to create all 14 tables

### Phase 2 — API integrations
- [ ] **Analytics page** (`/analytics`) — wire to `GET /api/analytics/user/:id` (low complexity, high impact)
- [ ] **Spotify embed** — search tracks by mood via Spotify Web API, render iframes in session music phase
- [ ] **YouTube embed** — search short clips by mood keyword via YouTube Data API
- [ ] **Redis Socket.io adapter** — `@socket.io/redis-adapter` for multi-instance scaling
- [ ] **Redis room state cache** — active participant lists

### Phase 3 — Features
- [ ] **Creator Mode** — custom mood packs, private rooms, event hosting
- [ ] **AI Voice Host** — LiveKit Agents SDK for voice-driven room host
- [ ] **Premium subscription** — Stripe integration
- [ ] **Push notifications** — friend joins room

---

## Key File Locations

```
D:\Codes\Projects\VibeVerse\
├── .env                                    ← gitignored; user fills this
├── .env.example                            ← template with DATABASE_URL + DIRECT_URL
├── .gitignore
├── .memory/
│   └── session.md                          ← this file
├── package.json                            ← root workspace
├── turbo.json
├── tsconfig.base.json
├── QuickStart.md                           ← v0.3.0
├── _docs/
│   ├── ARCHITECTURE.md
│   └── CHANGELOG.md                        ← latest: v0.2.1
├── apps/
│   ├── web/
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   ├── package.json                    ← dotenv-cli added, db:* scripts updated
│   │   ├── prisma/
│   │   │   └── schema.prisma               ← 14 models, directUrl = env("DIRECT_URL")
│   │   └── src/
│   │       ├── app/  (all pages)
│   │       ├── components/layout/providers.tsx
│   │       ├── lib/prisma.ts
│   │       ├── lib/api-client.ts
│   │       ├── store/ (3 Zustand stores)
│   │       └── types/next-auth.d.ts
│   └── server/
│       └── src/
│           ├── index.ts
│           ├── routes/ (6 route files)
│           ├── services/ai.service.ts
│           ├── socket/handlers.ts
│           ├── middleware/ (3 files)
│           └── lib/ (3 files)
└── packages/
    ├── shared-types/src/index.ts
    ├── ui/src/ (mood-colors.ts, mood-labels.ts)
    └── ai-prompts/src/index.ts
```

---

## Notes for Next Session

1. Start by checking if migration has been run: ask user to confirm or run `npm run db:migrate`
2. If migration done, proceed to **analytics page API wiring** (highest priority remaining feature)
3. Never run `npx prisma ...` directly — always use `npm run db:*` scripts
4. Never push to git remote unless user explicitly asks
5. CRLF warnings on Windows commits are normal and non-blocking
6. Mock data fallbacks exist on dashboard, mood, and rooms pages — this is intentional for unauthenticated dev

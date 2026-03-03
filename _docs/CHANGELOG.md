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

*Next: Spotify/YouTube embed integration, Redis Socket.io adapter, Analytics page API wiring, Creator Mode*


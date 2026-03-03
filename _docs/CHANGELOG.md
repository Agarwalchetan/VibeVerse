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

*Next: Authentication (NextAuth), real Spotify/YouTube integration, Redis Phase 2*

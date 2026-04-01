# VibeVerse

> A mood-based social audio platform where AI helps facilitate meaningful conversations.

Current release: `v0.5.1` (Phase 5 complete, 393 tests passing)

## Features

- **Mood-Based Rooms** - Join rooms matching your current mood (calm, anxious, motivated, etc.)
- **AI-Powered Conversations** - AI generates conversation starters, follow-ups, and silence breakers
- **Real-Time Chat** - Socket.io powered messaging with AI moderation
- **Video/Audio Rooms** - LiveKit-powered video chat with speaking indicators
- **Mood Sessions** - Personalized AI-generated content based on your mood and energy level
- **Media Embeds (Phase 5)** - Mood-matched Spotify tracks + YouTube videos in session flow
- **Gamification** - XP system, achievements, and streaks to encourage engagement
- **Anonymous Mode** - Option to participate anonymously for sensitive topics

## Tech Stack

- **Frontend:** Next.js 14, React 18, Tailwind CSS, Framer Motion
- **Backend:** Express.js, Socket.io, Prisma ORM
- **Database:** PostgreSQL (Neon)
- **Video:** LiveKit
- **AI:** Multi-provider support (Groq, OpenAI, Google Gemini)
- **Auth:** NextAuth.js with Google/Discord OAuth

## Quick Start

For a full setup walkthrough, see [QuickStart.md](QuickStart.md).

### Prerequisites
- Node.js 20+
- npm 10+

### Installation

```bash
# Clone the repo
git clone https://github.com/your-org/vibeverse.git
cd vibeverse

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials (see .env.example for details)

# Push database schema
cd apps/web && npm run db:push

# (Optional) Seed with sample data
npm run db:seed

# Start development servers
cd ../.. && npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000

## Project Structure

```
vibeverse/
├── apps/
│   ├── web/              # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/      # App router pages
│   │   │   ├── components/
│   │   │   ├── lib/      # Utilities, auth, API client
│   │   │   └── store/    # Zustand stores
│   │   └── prisma/       # Database schema and seed
│   └── server/           # Express.js backend
│       └── src/
│           ├── routes/   # API routes
│           ├── services/ # AI, moderation services
│           ├── socket/   # Socket.io handlers
│           └── lib/      # AI client, LiveKit
├── packages/
│   ├── shared-types/     # TypeScript types
│   ├── ui/               # Shared UI constants
│   └── ai-prompts/       # AI prompt builders
├── docs/                 # Architecture, roadmap, API docs
└── tests/                # Jest tests
```

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - System architecture and design
- [docs/ROADMAP.md](docs/ROADMAP.md) - Phase-by-phase product roadmap
- [docs/API.md](docs/API.md) - REST API reference
- [CHANGELOG.md](CHANGELOG.md) - Release history
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines
- [SECURITY.md](SECURITY.md) - Security policy and reporting
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) - Community standards

## Available Scripts

```bash
# Development
npm run dev          # Start all services

# Building
npm run build        # Build all packages

# Testing
npm run test         # Run all tests
npm run test:watch   # Watch mode

# Code Quality
npm run lint         # ESLint
npm run type-check   # TypeScript

# Database (run from apps/web)
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:push      # Push schema changes
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database
```

## Environment Variables

See [`.env.example`](.env.example) for all required variables. Key ones:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Secret for JWT signing |
| `GOOGLE_CLIENT_ID/SECRET` | Google OAuth credentials |
| `AI_PROVIDER` | AI provider: `groq`, `openai`, or `gemini` |
| `GROQ_API_KEY` | Groq API key (if using Groq) |
| `LIVEKIT_*` | LiveKit credentials for video |
| `NEXT_PUBLIC_API_URL` | Backend URL for frontend |

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions covering:
- Vercel (frontend)
- Railway (backend)
- Neon (database)
- LiveKit Cloud (video)

## Room Types

| Type | Description |
|------|-------------|
| `vent` | Safe space for sharing feelings |
| `lofi_chill` | Relaxed atmosphere with music vibes |
| `ai_dj` | AI-curated music and conversation |
| `storytelling` | Share and listen to stories |
| `debate` | Friendly discussions on topics |

## Mood Types

`tired`, `angry`, `motivated`, `heartbroken`, `bored`, `lonely`, `happy`, `anxious`, `calm`, `excited`

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE.md](LICENSE.md).

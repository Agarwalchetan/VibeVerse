# VibeVerse

> A mood-based social audio platform where AI helps facilitate meaningful conversations.

## Features

- **Mood-Based Rooms** - Join rooms matching your current mood (calm, anxious, motivated, etc.)
- **AI-Powered Conversations** - AI generates conversation starters, follow-ups, and silence breakers
- **Real-Time Chat** - Socket.io powered messaging with AI moderation
- **Video/Audio Rooms** - LiveKit-powered video chat with speaking indicators
- **Mood Sessions** - Personalized AI-generated content based on your mood and energy level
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
└── tests/                # Jest tests
```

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

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

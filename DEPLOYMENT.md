# VibeVerse Deployment Guide

This guide covers deploying VibeVerse to production using Vercel (frontend) and Railway (backend).

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRODUCTION                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│   │   Vercel     │────▶│   Railway    │────▶│   Neon DB    │   │
│   │  (Next.js)   │     │  (Express)   │     │ (PostgreSQL) │   │
│   │  Port 443    │     │  Port 4000   │     │              │   │
│   └──────────────┘     └──────────────┘     └──────────────┘   │
│          │                    │                                  │
│          │              ┌─────┴─────┐                           │
│          │              ▼           ▼                           │
│          │        ┌──────────┐ ┌──────────┐                     │
│          │        │ LiveKit  │ │  Groq/   │                     │
│          │        │  Cloud   │ │  OpenAI  │                     │
│          │        └──────────┘ └──────────┘                     │
│          │                                                       │
│          └──────────────▶ Socket.io (WebSocket)                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Prerequisites

1. **Accounts needed:**
   - [Vercel](https://vercel.com) - Frontend hosting
   - [Railway](https://railway.app) - Backend hosting
   - [Neon](https://neon.tech) - PostgreSQL database
   - [LiveKit Cloud](https://livekit.io) - Video/audio infrastructure
   - [Google Cloud Console](https://console.cloud.google.com) - OAuth
   - [Groq](https://console.groq.com) or [OpenAI](https://platform.openai.com) - AI provider

2. **Local tools:**
   - Node.js 20+
   - npm 10+
   - Git

## Step 1: Database Setup (Neon)

1. Create a new project at [neon.tech](https://neon.tech)
2. Copy both connection strings:
   - **Pooled connection** → `DATABASE_URL`
   - **Direct connection** → `DIRECT_URL`

3. Run initial migration:
   ```bash
   cd apps/web
   npm run db:push
   ```

4. (Optional) Seed the database:
   ```bash
   npm run db:seed
   ```

## Step 2: LiveKit Setup

1. Create account at [livekit.io](https://livekit.io)
2. Create a new project
3. Copy credentials:
   - API Key → `LIVEKIT_API_KEY`
   - API Secret → `LIVEKIT_API_SECRET`
   - WebSocket URL → `LIVEKIT_URL` and `NEXT_PUBLIC_LIVEKIT_URL`

## Step 3: OAuth Setup

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create or select a project
3. Navigate to APIs & Services → Credentials
4. Create OAuth 2.0 Client ID (Web application)
5. Add authorized redirect URIs:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://your-domain.com/api/auth/callback/google`
6. Copy Client ID and Secret

### Discord OAuth (Optional)
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Navigate to OAuth2
4. Add redirect URIs (same pattern as Google)
5. Copy Client ID and Secret
6. Set `ENABLE_DISCORD_AUTH="true"`

## Step 4: Deploy Backend (Railway)

1. Connect your GitHub repo to Railway
2. Create new service from `apps/server` directory
3. Set root directory to `apps/server`
4. Add environment variables:

```env
# Database
DATABASE_URL=your-neon-pooled-url
DIRECT_URL=your-neon-direct-url

# Auth
NEXTAUTH_SECRET=your-secret-key

# AI (choose one provider)
AI_PROVIDER=groq
GROQ_API_KEY=your-groq-key
# OR
AI_PROVIDER=openai
OPENAI_API_KEY=your-openai-key

# LiveKit
LIVEKIT_API_KEY=your-key
LIVEKIT_API_SECRET=your-secret
LIVEKIT_URL=wss://your-project.livekit.cloud

# Server
PORT=4000
CLIENT_URL=https://your-vercel-domain.vercel.app
NODE_ENV=production
```

5. Deploy and note the public URL (e.g., `https://vibeverse-server.up.railway.app`)

## Step 5: Deploy Frontend (Vercel)

1. Import your GitHub repo to Vercel
2. Set root directory to `apps/web`
3. Framework preset: Next.js
4. Add environment variables:

```env
# Database
DATABASE_URL=your-neon-pooled-url
DIRECT_URL=your-neon-direct-url

# Auth
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=https://your-vercel-domain.vercel.app

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Discord OAuth (optional)
ENABLE_DISCORD_AUTH=false
DISCORD_CLIENT_ID=your-discord-client-id
DISCORD_CLIENT_SECRET=your-discord-client-secret

# Public URLs (accessible in browser)
NEXT_PUBLIC_API_URL=https://vibeverse-server.up.railway.app
NEXT_PUBLIC_LIVEKIT_URL=wss://your-project.livekit.cloud
```

5. Deploy

## Step 6: Post-Deployment

### Update OAuth Redirect URIs
Add your production URLs to Google/Discord OAuth settings:
- `https://your-domain.com/api/auth/callback/google`
- `https://your-domain.com/api/auth/callback/discord`

### Update CORS
Ensure `CLIENT_URL` in Railway matches your Vercel domain exactly.

### Database Migrations
For schema changes, run migrations locally with production DATABASE_URL:
```bash
npx dotenv-cli -e .env.production -- prisma migrate deploy
```

## Environment Variables Reference

| Variable | Required | Where | Description |
|----------|----------|-------|-------------|
| `DATABASE_URL` | Yes | Both | Neon pooled connection string |
| `DIRECT_URL` | Yes | Both | Neon direct connection string |
| `NEXTAUTH_SECRET` | Yes | Both | Random secret for JWT signing |
| `NEXTAUTH_URL` | Yes | Frontend | Production URL of your app |
| `GOOGLE_CLIENT_ID` | Yes | Frontend | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Frontend | Google OAuth client secret |
| `ENABLE_DISCORD_AUTH` | No | Frontend | Enable Discord OAuth (default: false) |
| `DISCORD_CLIENT_ID` | No | Frontend | Discord OAuth client ID |
| `DISCORD_CLIENT_SECRET` | No | Frontend | Discord OAuth client secret |
| `AI_PROVIDER` | Yes | Backend | AI provider: openai, groq, or gemini |
| `OPENAI_API_KEY` | If using OpenAI | Backend | OpenAI API key |
| `GROQ_API_KEY` | If using Groq | Backend | Groq API key |
| `GEMINI_API_KEY` | If using Gemini | Backend | Google Gemini API key |
| `LIVEKIT_API_KEY` | Yes | Backend | LiveKit API key |
| `LIVEKIT_API_SECRET` | Yes | Backend | LiveKit API secret |
| `LIVEKIT_URL` | Yes | Backend | LiveKit WebSocket URL |
| `NEXT_PUBLIC_LIVEKIT_URL` | Yes | Frontend | LiveKit WebSocket URL (public) |
| `NEXT_PUBLIC_API_URL` | Yes | Frontend | Backend API URL (public) |
| `PORT` | No | Backend | Server port (default: 4000) |
| `CLIENT_URL` | Yes | Backend | Frontend URL for CORS |
| `NODE_ENV` | No | Both | Environment: development or production |

## Troubleshooting

### Database Connection Issues
- **Neon sleeping:** Free tier databases suspend after inactivity. First request may take 5-10 seconds to wake.
- **Connection refused:** Check that you're using the pooled URL for `DATABASE_URL`.

### CORS Errors
- Ensure `CLIENT_URL` in backend matches your frontend domain exactly (no trailing slash).
- Check that WebSocket connections are allowed.

### OAuth Callback Errors
- Verify redirect URIs match exactly (protocol, domain, path).
- Check that `NEXTAUTH_URL` is set correctly.

### AI Not Responding
- Verify API key is valid and has credits.
- Check model name is correct (Groq models get decommissioned periodically).
- Current working Groq model: `llama-3.1-8b-instant`

### LiveKit Video Not Connecting
- Ensure both `LIVEKIT_URL` and `NEXT_PUBLIC_LIVEKIT_URL` are set.
- Check browser console for WebSocket errors.
- Verify LiveKit project is active.

## Local Development

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your credentials

# Push database schema
cd apps/web && npm run db:push

# Seed database (optional)
npm run db:seed

# Start development servers
cd ../.. && npm run dev
```

## Scripts Reference

```bash
# Root level
npm run dev        # Start all services in dev mode
npm run build      # Build all packages
npm run test       # Run all tests
npm run lint       # Lint all packages
npm run type-check # Type check all packages

# apps/web
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database with sample data

# apps/server
npm run dev    # Start server with hot reload
npm run build  # Build for production
npm run start  # Start production server
```

## Security Checklist

- [ ] `NEXTAUTH_SECRET` is a strong random string (32+ characters)
- [ ] Database credentials are not exposed in client-side code
- [ ] API keys are not committed to Git
- [ ] OAuth redirect URIs are restricted to your domains
- [ ] CORS is configured to only allow your frontend domain
- [ ] Rate limiting is enabled on the backend
- [ ] Database uses SSL (`sslmode=require`)

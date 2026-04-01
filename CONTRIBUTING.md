# Contributing to VibeVerse

Thanks for your interest in contributing.

## Prerequisites

- Node.js `>=20`
- npm `>=10`
- A root `.env` file copied from `.env.example`

## Local Setup

```bash
npm install
cp .env.example .env
npm run db:generate --workspace=apps/web
npm run db:push --workspace=apps/web
npm run dev
```

## Development Rules

- Keep changes scoped and focused.
- Follow existing TypeScript and linting conventions.
- Use existing `npm run db:*` scripts for Prisma operations.
- Do not commit secrets (`.env`, credentials, tokens).

## Testing

Run tests before opening a PR:

```bash
npm test
```

Useful subsets:

```bash
npm run test:packages
npm run test:server
npm run test:web
npm run test:integration
```

## Commit Messages

Use concise conventional-style messages:

- `feat: add media routes for mood embeds`
- `fix: handle missing auth token in users route`
- `docs: update roadmap for phase 5 completion`

## Pull Requests

1. Create a branch from `main`.
2. Make your changes.
3. Run tests and ensure they pass.
4. Open a PR with:
   - what changed
   - why it changed
   - testing notes

## Code of Conduct

By contributing, you agree to follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

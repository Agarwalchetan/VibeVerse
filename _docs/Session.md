# VibeVerse — Session Memory

> Last updated: 2026-03-06
> AI model: `gpt-4o-mini` (multi-provider fallback via `AI_PROVIDER` env var: groq, gemini)

---

## Project Overview

**VibeVerse** is a full-stack monorepo (Turborepo + npm workspaces) consisting of:

| Package | Description |
|---|---|
| `apps/web` | Next.js 14 frontend |
| `apps/server` | Express + Socket.IO backend |
| `packages/shared-types` | Pure TypeScript types shared across apps |
| `packages/ui` | Shared React UI utilities (mood labels, colors) |
| `packages/ai-prompts` | AI prompt builders, depends on shared-types |

- **Database:** Neon (hosted PostgreSQL) — NOT localhost. Never use `npx prisma ...` directly; always use `npm run db:*` scripts.
- **Root `.env`:** Single file read by both apps.
- **Platform:** Windows (CRLF warnings on commit are normal and non-blocking).
- **Working directory:** `D:\Codes\Projects\VibeVerse\`

---

## Git State (as of this session)

```
HEAD → 060c8a2  fix: add missing tsconfigs, eslintrc, and resolve type/lint errors to fix CI
       95c88fb  Feat: Confiregered Files          (deleted jest.config.ts from git)
       daa4f60  docs: update all docs to v0.4.2 and add PLANNING.md with 11 future phases
origin/main → 2b0b1a0  fix: commit updated package-lock.json to sync test devDependencies
```

3 commits are local and have NOT been pushed yet. When pushed, CI should go green.

---

## Session Goal

Fix all 6 failing CI jobs on `main` triggered by commit `2b0b1a0`:

| CI Job | Root Cause | Status |
|---|---|---|
| CI / Tests (packages) | Duplicate jest config (`jest.config.ts` + `jest.config.js`) | Fixed in `95c88fb` |
| CI / Tests (server) | Same duplicate jest config | Fixed in `95c88fb` |
| CI / Tests (web) | Same duplicate jest config | Fixed in `95c88fb` |
| CI / Tests (integration) | Same duplicate jest config | Fixed in `95c88fb` |
| CI / Type check | Missing `tsconfig.json` in all 3 packages | Fixed in `060c8a2` |
| CI / Lint | Missing `apps/web/.eslintrc.json` — `next lint` entered interactive mode | Fixed in `060c8a2` |

---

## All Fixes Applied

### Fix 1 — Duplicate Jest Config (commit `95c88fb`, by user)
- Deleted `jest.config.ts` from git tracking.
- Only `jest.config.js` remains (4 projects: packages, server, web, integration).

### Fix 2 — Missing `tsconfig.json` in packages (commit `060c8a2`)

**Files created:**

`packages/shared-types/tsconfig.json`
```json
{
  "extends": "../../tsconfig.base.json",
  "include": ["src"]
}
```

`packages/ui/tsconfig.json`
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ES2022", "DOM"],
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
```

`packages/ai-prompts/tsconfig.json`
```json
{
  "extends": "../../tsconfig.base.json",
  "include": ["src"]
}
```

### Fix 3 — Missing ESLint config for `apps/web` (commit `060c8a2`)

**File created:**

`apps/web/.eslintrc.json`
```json
{
  "extends": "next/core-web-vitals"
}
```

### Fix 4 — Server `tsconfig.json` `rootDir` too narrow (commit `060c8a2`)

`apps/server/tsconfig.json` — replaced `"rootDir": "./src"` with:
```json
"rootDirs": ["./src", "../../packages/shared-types/src", "../../packages/ai-prompts/src"]
```

Without this, `tsc` rejected package source files imported via `paths` aliases as being outside `rootDir`.

### Fix 5 — Unused import in `livekit.ts` (commit `060c8a2`)

`apps/server/src/routes/livekit.ts` — removed:
```ts
import { AppError } from "../middleware/error-handler";
```
`AppError` was imported but never used; `noUnusedLocals: true` in `tsconfig.base.json` caused a type error.

### Fix 6 — Unescaped apostrophe in `onboarding/page.tsx` (commit `060c8a2`)

`apps/web/src/app/onboarding/page.tsx:430` — changed:
```tsx
{" "}— we've got something for that.
```
to:
```tsx
{" "}— we&apos;ve got something for that.
```
Required by `react/no-unescaped-entities` ESLint rule.

---

## Local Verification Results (all passing)

| Command | Result |
|---|---|
| `npm run type-check` | 5/5 packages pass |
| `npm run lint` | Clean — no warnings or errors |
| `npm test` | 376/376 tests pass, 23 test suites |

---

## Key Architecture Notes

### `tsconfig.base.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    ...
  }
}
```

### `apps/server/tsconfig.json`
- Uses `module: CommonJS` / `moduleResolution: node` (overrides base).
- Uses `paths` to resolve `@vibeverse/shared-types` and `@vibeverse/ai-prompts` directly to source `.ts` files (not compiled output).
- Uses `rootDirs` (not `rootDir`) to allow tsc to accept files from package source trees.

### Package `main` / `types` fields
All three packages point directly at `./src/index.ts` — they are consumed as TypeScript source, not compiled. This is why `paths` in the server tsconfig points to `.ts` source files.

### ESLint
Only `apps/web` has a lint script (`next lint`). `apps/server` has no lint script and is not affected by ESLint CI.

### Jest
Root `jest.config.js` defines 4 projects:
- `packages` — `tests/packages/**`
- `server` — `tests/server/**`
- `web` — `tests/web/**`
- `integration` — `tests/integration/**`

CI runs each as a separate job. The duplicate `jest.config.ts` caused "Multiple configurations found" in all 4.

---

## Docs Updated This Session

| File | Changes |
|---|---|
| `_docs/CHANGELOG.md` | Fixed v0.4.0/v0.4.1 ordering; added v0.4.2 entry |
| `_docs/ARCHITECTURE.md` | Version footer; extended file tree with `tests/`, `.github/`, `_docs/` |
| `_docs/TESTING.md` | Version footer to v0.4.2 |
| `_docs/CI_CD.md` | Added "Known CI Gotchas" section about package-lock.json sync |
| `QuickStart.md` | Checklist, up-next phases, file tree, version footer |
| `_docs/PLANNING.md` | Created — 11 future phases (Phase 5–15) with full detail |
| `_docs/Session.md` | Created — this file |

---

## Next Steps (when resuming)

1. `git push` from `D:\Codes\Projects\VibeVerse` — pushes 3 commits, triggers CI
2. Monitor: `gh run list --limit 5` or GitHub Actions dashboard
3. All 6 jobs should be green against commit `060c8a2`
4. If any job unexpectedly fails, run `gh run view <run-id> --log-failed` to diagnose

---

## Important Rules / Gotchas

- Never run `npx prisma ...` — always use `npm run db:*` scripts
- Single root `.env` — both apps read from it
- Database is Neon (hosted Postgres) — not localhost
- CRLF warnings on Windows git commits are normal and non-blocking
- `apps/web/tsconfig.tsbuildinfo` is generated — do NOT commit it
- `noUnusedLocals: true` and `noUnusedParameters: true` are active in the base tsconfig — any unused import/variable will fail type-check
- `react/no-unescaped-entities` is enforced by `next/core-web-vitals` — escape `'`, `"`, `>`, `}` in JSX text

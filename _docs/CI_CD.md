# VibeVerse — CI/CD Documentation

> GitHub Actions workflows for automated testing, type-checking, linting, and build verification.

---

## Table of Contents

1. [Overview](#overview)
2. [Workflows](#workflows)
   - [ci.yml — Main CI](#ciyml--main-ci)
   - [pr-checks.yml — PR Quality Gate](#pr-checksyml--pr-quality-gate)
3. [Environment Variables in CI](#environment-variables-in-ci)
4. [Branch Protection Setup](#branch-protection-setup)
5. [Coverage Artifacts](#coverage-artifacts)
6. [Running the Same Checks Locally](#running-the-same-checks-locally)

---

## Overview

Two workflows live in `.github/workflows/`:

| File | Trigger | Purpose |
|------|---------|---------|
| `ci.yml` | Push or PR to any branch | Full quality gate: install → type-check + lint + test matrix → build |
| `pr-checks.yml` | PR opened / updated (non-draft) | Coverage-enabled tests, changed-file detection, single `pr-ready` status check |

Both run on `ubuntu-latest` with Node.js 20.

---

## Workflows

### `ci.yml` — Main CI

**Triggers:**
```yaml
on:
  push:
    branches: ["**"]
  pull_request:
    branches: ["**"]
```

**Job graph:**

```
install
  ├── type-check   (tsc --noEmit for server + web)
  ├── lint         (eslint)
  └── test         (matrix: packages | server | web | integration)
        └── build  (turbo build — only runs if all test jobs pass)
```

**`install` job:**
- Checks out the repo
- Sets up Node 20 with npm cache
- Runs `npm ci`
- Uploads `node_modules` as a cache artifact

**`type-check` job:**
- Downloads cached `node_modules`
- Runs `npx tsc --noEmit` in both `apps/server` and `apps/web`

**`lint` job:**
- Downloads cached `node_modules`
- Runs `npm run lint` (ESLint via Turborepo)

**`test` job (matrix):**

```yaml
strategy:
  fail-fast: false
  matrix:
    project: [packages, server, web, integration]
```

Each matrix leg runs:
```bash
npx jest --selectProjects ${{ matrix.project }} --forceExit --ci
```

Coverage artifacts are uploaded for `server` and `packages` projects (7-day retention).

**`build` job:**
- Depends on all 4 test matrix jobs passing
- Runs `npm run build` (Turborepo builds both apps and all packages)

**Injected env stubs (all tests are fully mocked — no real secrets needed):**

```yaml
env:
  NEXTAUTH_SECRET: test-secret
  JWT_SECRET: test-secret
  DATABASE_URL: postgresql://test:test@localhost/test
  AI_PROVIDER: openai
  OPENAI_API_KEY: sk-test
  LIVEKIT_API_KEY: test
  LIVEKIT_API_SECRET: test
  LIVEKIT_WS_URL: ws://localhost:7880
```

---

### `pr-checks.yml` — PR Quality Gate

**Triggers:**
```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
```

Draft PRs are skipped automatically:
```yaml
if: github.event.pull_request.draft == false
```

**Changed-file detection:**

Uses `dorny/paths-filter` to detect which parts of the codebase changed:

```yaml
- id: filter
  uses: dorny/paths-filter@v3
  with:
    filters: |
      server:
        - 'apps/server/**'
        - 'tests/server/**'
        - 'tests/integration/**'
      web:
        - 'apps/web/**'
        - 'tests/web/**'
      packages:
        - 'packages/**'
        - 'tests/packages/**'
```

Each test project only runs when its related paths changed, saving CI minutes on small PRs.

**Coverage:**

All 4 projects run with `--coverage` when triggered:
```bash
npx jest --selectProjects ${{ matrix.project }} --coverage --forceExit --ci
```

Coverage artifacts are retained for 14 days per PR.

**`pr-ready` summary job:**

```yaml
pr-ready:
  needs: [test]
  runs-on: ubuntu-latest
  steps:
    - run: echo "All PR checks passed"
```

This job is the single required status check. Set it as the required check in GitHub branch
protection rules — you don't need to add each individual test matrix job.

---

## Environment Variables in CI

No real secrets are required for the test suite. Every test that touches Prisma, the AI client,
or LiveKit mocks those dependencies entirely.

The stubs below are sufficient for all 376 tests to pass:

| Variable | Value in CI | Purpose |
|----------|-------------|---------|
| `NEXTAUTH_SECRET` | `test-secret` | JWT signing in auth middleware tests |
| `JWT_SECRET` | `test-secret` | Server auth middleware tests |
| `DATABASE_URL` | `postgresql://test:test@localhost/test` | Satisfies Prisma env validation (no real DB connection made) |
| `AI_PROVIDER` | `openai` | Provider selection (AI client is mocked) |
| `OPENAI_API_KEY` | `sk-test` | Satisfies SDK init (lazy-initialized, never called in tests) |
| `LIVEKIT_API_KEY` | `test` | LiveKit token tests (SDK mocked) |
| `LIVEKIT_API_SECRET` | `test` | LiveKit token tests (SDK mocked) |
| `LIVEKIT_WS_URL` | `ws://localhost:7880` | LiveKit config (never connected in tests) |

---

## Branch Protection Setup

To enforce the CI gate on your main branch:

1. Go to **Settings → Branches → Add rule** for `main`
2. Enable **"Require status checks to pass before merging"**
3. Add **`pr-ready`** as the required check (from `pr-checks.yml`)
4. Optionally also add **`build`** from `ci.yml`
5. Enable **"Require branches to be up to date before merging"**

With this setup, any PR that has failing tests, type errors, or a broken build cannot be merged.

---

## Coverage Artifacts

Coverage reports (lcov + text summary) are uploaded as GitHub Actions artifacts:

| Workflow | Projects | Retention |
|----------|----------|-----------|
| `ci.yml` | `server`, `packages` | 7 days |
| `pr-checks.yml` | all 4 | 14 days |

To download a coverage report:
1. Go to the Actions tab on GitHub
2. Select the workflow run
3. Scroll to **Artifacts** at the bottom of the run summary
4. Download `coverage-server` or `coverage-packages`

The lcov report can be opened in VS Code with the **Coverage Gutters** extension or uploaded to
a service like Codecov or Coveralls if integrated.

---

## Running the Same Checks Locally

```bash
# Type check (matches CI type-check job)
npx tsc --noEmit --project apps/server/tsconfig.json
npx tsc --noEmit --project apps/web/tsconfig.json

# Lint (matches CI lint job)
npm run lint

# All tests (matches CI test matrix)
npm test -- --forceExit

# Individual projects (matches matrix legs)
npm run test:packages
npm run test:server
npm run test:web
npm run test:integration

# With coverage (matches pr-checks.yml)
npm run test:coverage

# Build (matches CI build job)
npm run build
```

---

## Known CI Gotchas

### `package-lock.json` must be committed and in sync

`npm ci` (used in all CI jobs) requires `package-lock.json` to exactly match `package.json`.
If you add or remove dependencies locally, always run `npm install` from the repo root to
regenerate the lock file, then commit it alongside the `package.json` change.

Symptom when out of sync:
```
npm ci can only install packages when your package.json and package-lock.json
are in sync. Please update your lock file.
```

Fix:
```bash
npm install          # regenerates package-lock.json
git add package-lock.json
git commit -m "fix: sync package-lock.json"
```

---

*Last updated: 2026-03-06*
*Version: 0.4.2 — Added package-lock.json CI gotcha note*

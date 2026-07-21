# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Fullstack monorepo with Next.js frontend and NestJS backend. Uses npm workspaces + Turborepo for unified dependency management. The frontend currently implements **KIWI House** (FEAT-1), a frontend-only Taichung short-stay site — see the Frontend App section below.

```
├── frontend/           # Next.js 15 (App Router) + TanStack Query + Jest — port 3001
├── backend/            # NestJS 11 + nodemon — port 3000
├── shared/             # Shared TypeScript types (@repo/shared)
├── .claude/commands/   # Custom slash commands
├── documents/          # Work tracking (organized by ticket)
├── turbo.json          # Turborepo configuration
└── package.json        # npm workspaces root
```

## Commands

```bash
npm install              # Install all dependencies
npm run dev              # Start FE (:3001) + BE (:3000) in parallel
npm run build            # Build all workspaces
npm run test             # Run all tests
npm run lint             # Lint all code
```

**Backend tests:**
```bash
cd backend && npm run test          # Jest unit tests
cd backend && npm run test:watch    # Watch mode
cd backend && npm run test:cov      # Coverage report
cd backend && npm run test:e2e      # E2E tests
```

**Run a single test file:**
```bash
cd frontend && npx jest src/path/to/file.spec.ts
cd backend  && npx jest src/path/to/file.spec.ts
```

## Architecture

### Request Flow

The home page (`frontend/src/app/page.tsx`) renders the **KIWI House** single-page app (`components/site-shell.tsx`) — client-side, no backend calls. See the Frontend App section.

The original health-check demo remains as reference boilerplate (not used by the home page):

- `useHealth()` (TanStack Query) → `${NEXT_PUBLIC_API_URL}/api/health` → NestJS returns `HealthResponse` (shared type)
- **API client / fetchers**: `frontend/src/utils/fetchers/*` construct URLs from `NEXT_PUBLIC_API_URL` (default: `http://localhost:3000`)
- **Providers**: `frontend/src/app/providers.tsx` — wraps app in `ThemeProvider` (next-themes) + `I18nextProvider` + `TanStackQueryProvider`

### Shared Types

`shared/src/types/` exports interfaces used by both frontend and backend:
- `HealthResponse` — `{ status: 'ok' | 'error', timestamp: string }`
- `ApiResponse<T>` — generic wrapper

Import as: `import { HealthResponse } from '@repo/shared'`

### Backend Structure

- `src/main.ts` — bootstraps NestJS, enables CORS (`origin: true, credentials: true`), mounts Swagger UI at `/` and JSON at `/api-json`
- `src/app.module.ts` — root module, loads global `ConfigModule` (reads `.env`)
- DTOs in `src/dto/` implement shared interfaces and add Swagger decorators

### Environment Variables

Copy `.env.example` to `.env` in each workspace before running:
- `backend/.env` — `NODE_ENV`, `PORT` (default 3000)
- `frontend/.env.local` — `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`)

## Frontend App — KIWI House (FEAT-1)

Dark tech-aesthetic short-stay site for two Taichung residences. Frontend-only. Entry:
`app/page.tsx` → `components/site-shell.tsx` (owns the active tab + cross-tab navigation via
`components/site-context.tsx`). PRD & plan in `documents/FEAT-1/`.

**Added on top of the boilerplate:** Tailwind v4 + shadcn/ui (`components/ui/`), Framer Motion,
react-i18next, next-themes, react-day-picker (via shadcn `Calendar`), and `d3-geo` +
`topojson-client` + `taiwan-atlas` (map — build-time only).

- **Tabs** (`components/tabs/`): `locations` (map hero), `neighborhood`, `reserve`, `contact`.
- **Map hero** (`features/locations/`): `taiwan-map.tsx` (layered SVG: outline, glowing
  Taichung boundary + flowing comet, beacons), `beacon.tsx` (one interactive point),
  `property-panel.tsx` (reveal panel). Geometry is **generated** — do NOT hand-edit
  `features/locations/map-data.ts`; run `node scripts/generate-map.mjs`. Beacon pins live in
  `lib/properties.ts` and are stylized (the two districts overlap at island scale); the panel
  shows real coordinates.
- **i18n**: `src/i18n/index.ts` (react-i18next, `zh` default/fallback, no locale routing);
  strings in `src/i18n/locales/{zh,en,ja,fr,de}.json`. Server + first client render use `zh`;
  the stored locale is applied on mount in `providers.tsx` to avoid hydration mismatch.
- **Theme**: next-themes, `attribute="class"`, `defaultTheme="dark"`. Tokens (shadcn + brand
  map colors) in `app/globals.css`; `<html suppressHydrationWarning>` in `layout.tsx`.
- **Images**: bundled in `public/images/` (placeholders). `next.config.ts` sets
  `images.unoptimized: true` so photos serve directly from `/public` (no `/_next/image`
  optimizer) and render in any environment.
- **Booking**: `reserve-tab.tsx` computes `nights × NT$2,000` and `console.log`s the
  reservation on confirm — no backend, no persistence.

## Code Style

- **Prettier**: semi, 2-space tabs, 100 print width, single quotes, trailing commas
- **ESLint**: unified root `.eslintrc.js` — TypeScript, Next.js, Prettier; all packages at root
- **TypeScript**: strict mode; frontend uses `moduleResolution: bundler`; backend uses CommonJS + decorators; shared uses CommonJS

## Documentation Pattern

Work is tracked in `documents/[TICKET-NUMBER]/`:
```
documents/FEAT-1/
├── plans/        # PRDs, RFCs, design decisions
└── development/  # Implementation docs
```

## Custom Slash Commands

Located in `.claude/commands/[skill-name]/SKILL.md`. Replace `[TICKET]` with ticket ID (e.g., `FEAT-1`).

| Command | Description |
|---------|-------------|
| `/write-a-prd [TICKET]` | Create a PRD through systematic discovery |
| `/grill-me [TICKET]` | Stress-test a plan through questioning |
| `/tdd [TICKET]` | Implement features with test-driven development |
| `/triage-issue [TICKET]` | Investigate bugs and create fix plans |
| `/improve-codebase-architecture [TICKET]` | Find architectural improvements |
| `/deploy-vercel [TICKET]` | Deploy to Vercel with step-by-step guidance |

## Deployment (Vercel)

Live URLs:
- **Frontend**: https://kiwi-house.vercel.app/
- **Backend**: https://kiwi-house-service.vercel.app/ (Swagger UI at `/`, JSON at `/api-json`)

Setup:
- **Frontend**: set root directory `frontend`, auto-detected as Next.js
- **Backend**: set root directory `backend`, runs as serverless function via `backend/api/index.ts`
  (caches the bootstrapped Nest app instance across warm invocations)
- Backend serverless limitations: cold starts, no WebSockets, 10s timeout
- **Swagger on Vercel**: the default `@nestjs/swagger` UI assets don't survive serverless
  bundling, so Swagger is served through a self-contained CDN-backed HTML shell
  (`src/common/swagger-cdn.ts`) mounted by both `main.ts` and `api/index.ts`. Keep the two
  `DocumentBuilder` configs in sync when editing either entry point.

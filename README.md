# KIWI House — Taichung Short-Stay Site

A dark, tech-aesthetic marketing site for two short-stay residences in Taichung, Taiwan,
built on a fully typed **Next.js + NestJS monorepo**. The signature feature is an
**animated, interactive map of Taiwan** rendered from real government boundary data — with
the heavy geospatial libraries compiled away at build time so nothing ships to the browser
but pre-rendered SVG.

| | |
| --- | --- |
| **Live demo (frontend)** | https://kiwi-house.vercel.app/ |
| **API + Swagger docs (backend)** | https://kiwi-house-service.vercel.app/ |
| **Stack** | Next.js 15 · React 18 · NestJS 11 · TypeScript (strict) · Tailwind v4 · Turborepo |

> The frontend is intentionally backend-free (the booking flow is client-side). The NestJS
> service ships alongside it to demonstrate a shared-types, OpenAPI-documented, serverless-deployed
> API within the same monorepo.

---

## Technical highlights

Skim these — each is a deliberate engineering decision, not a default.

### 🗺️ Build-time geospatial pipeline (the headline feature)

The animated Taiwan map hero is **generated, not hand-drawn**. A Node build script
([`frontend/scripts/generate-map.mjs`](frontend/scripts/generate-map.mjs)):

- Loads Taiwan county boundaries from `taiwan-atlas` (TopoJSON, MOI open data)
- Fits the main island into an SVG viewBox with a single **d3-geo Mercator projection**
- Projects **real address coordinates → SVG pixel space** for an accurate coordinate readout
- Emits static SVG path strings + geometry to a typed [`map-data.ts`](frontend/src/features/locations/map-data.ts)

**Why it matters:** `d3-geo` and the TopoJSON dataset never enter the client bundle — the app
ships only the pre-rendered paths. Coordinates are rounded to one decimal to shrink the path
strings by ~40% with no visible loss. This is the classic "do expensive work at build time"
optimization applied to maps.

### ✨ Hand-tuned SVG motion, SSR-safe by construction

The map ([`taiwan-map.tsx`](frontend/src/features/locations/taiwan-map.tsx)) layers a neon
coastline glow (SVG `feGaussianBlur` filters), a draw-on boundary animation, flowing "comet"
traces along the Taichung border (`stroke-dasharray` animation), targeting reticle brackets,
and interactive beacons — all in raw SVG + Framer Motion.

- The ambient particle field is a **deterministic pseudo-random layout** (index-based math, no
  `Math.random()`) so the server and client render identically — **zero hydration drift**.
- Every animation respects **`prefers-reduced-motion`** via `useReducedMotion()`.

### 🌐 i18n across 5 languages with a deliberate hydration strategy

Full localization in **中文 (default), English, 日本語, Français, Deutsch** via `react-i18next`
([`src/i18n/`](frontend/src/i18n/)).

The tricky part — solved cleanly: i18n is initialized with a **fixed locale (`zh`)** so the
server render and first client render always agree; the user's stored locale is then applied on
mount in [`providers.tsx`](frontend/src/app/providers.tsx). This sidesteps the hydration
mismatch that naïve locale-detection setups hit. Number and date formatting are locale-aware
(`toLocaleString` / `toLocaleDateString`), and `<html lang>` is mapped to proper BCP-47 tags
(`zh-Hant`).

### 🎨 Design system: dark-first theming with CSS design tokens

Tailwind v4 + shadcn/ui (Radix primitives) with a custom dark-tech token set defined as CSS
custom properties in [`globals.css`](frontend/src/app/globals.css). `next-themes` drives
light/dark via a `class` attribute with `suppressHydrationWarning`, and the SVG map reads the
same `--green` / `--coast` / `--scanline` tokens so the whole surface stays visually coherent
across themes.

### 🔒 One source of truth for types (monorepo)

`@repo/shared` ([`shared/`](shared/)) exports the interfaces both sides consume. Backend DTOs
`implement` the shared interfaces and add Swagger decorators; the frontend imports the same
types — so an API contract change is a **compile error on both ends**, not a runtime surprise.

### 🔌 Production-grade data layer (boilerplate, kept as reference)

A typed `fetch` wrapper ([`utils/fetchers/`](frontend/src/utils/fetchers/)) with generics for
response/request/error bodies, **`AbortController`-based timeouts**, a streaming variant, a
typed `ApiResponseError` class, and TanStack Query hooks. In dev, Next.js **rewrites `/api/*`**
to the backend so there's no CORS dance.

### ⚙️ Serverless-ready NestJS + a Swagger-on-Vercel workaround

The backend runs both as a normal Nest server ([`main.ts`](backend/src/main.ts)) and as a
**Vercel serverless function** ([`backend/api/index.ts`](backend/api/index.ts)) that caches the
bootstrapped app instance across warm invocations. Because the default Swagger UI assets don't
survive Vercel's serverless bundling, Swagger is served through a **self-contained CDN-backed
HTML shell** ([`swagger-cdn.ts`](backend/src/common/swagger-cdn.ts)) with HTML-escaped inputs.

---

## Architecture

```
short-stay-booking/  (npm workspaces + Turborepo)
├── frontend/   Next.js 15 App Router · Tailwind v4 · shadcn/ui · Framer Motion · i18next · TanStack Query
├── backend/    NestJS 11 · Swagger/OpenAPI · serverless handler
├── shared/     @repo/shared — TypeScript interfaces shared by FE + BE
└── documents/  Ticket-based work tracking (PRDs, plans, dev notes)
```

**Frontend request flow:** [`app/page.tsx`](frontend/src/app/page.tsx) →
[`site-shell.tsx`](frontend/src/components/site-shell.tsx) (owns active tab + animated
transitions) → four tabs: `locations` (map hero), `neighborhood`, `reserve`, `contact`.
Cross-tab navigation flows through a small React context
([`site-context.tsx`](frontend/src/components/site-context.tsx)) — e.g. clicking a map beacon
jumps to Reserve with that residence preselected.

**Booking:** [`reserve-tab.tsx`](frontend/src/components/tabs/reserve-tab.tsx) uses a shadcn
range calendar, computes `nights × NT$2,000` with `date-fns`, and confirms with a toast (no
backend / no persistence in this release).

---

## Tech stack

| Layer | Tools |
| --- | --- |
| **Frontend** | Next.js 15 (App Router), React 18, TypeScript (strict, `bundler` resolution) |
| **Styling / UI** | Tailwind v4, shadcn/ui + Radix, Framer Motion, `lucide-react`, `sonner` |
| **Maps / geo** | `d3-geo`, `topojson-client`, `taiwan-atlas` (**build-time only**) |
| **i18n / theming** | `react-i18next` (5 locales), `next-themes` |
| **Data** | TanStack Query v5, typed `fetch` wrapper, `date-fns` |
| **Backend** | NestJS 11, `@nestjs/swagger` (OpenAPI), `@nestjs/config` |
| **Monorepo / tooling** | npm workspaces, Turborepo, ESLint + Prettier (unified at root) |
| **Testing** | Jest (both workspaces), React Testing Library |
| **Deploy** | Vercel (frontend static/SSR + backend serverless function) |

---

## Quick start

```bash
npm install          # install all workspaces
npm run dev          # FE → http://localhost:3001  ·  BE → http://localhost:3000
npm run build        # build all workspaces (Turborepo pipeline)
npm run test         # run tests across workspaces
npm run lint         # lint everything from the root
```

Copy the env examples before running:

- `backend/.env` — `NODE_ENV`, `PORT` (default `3000`)
- `frontend/.env.local` — `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`)

**Regenerate the map** after changing coordinates (do not hand-edit `map-data.ts`):

```bash
cd frontend && node scripts/generate-map.mjs
```

> Boundaries: `taiwan-atlas` (MIT) — © 內政部 (Taiwan Ministry of the Interior) open data.
> Property photos in `frontend/public/images/` are placeholders — swap for real photography.

---

## Development workflow (AI-assisted)

This repo is built to be driven with **Claude Code**. Work is tracked per ticket under
[`documents/`](documents/) (PRDs and plans → implementation notes), and six custom slash
commands encode a structured workflow:

| Command | Purpose |
| --- | --- |
| `/write-a-prd [TICKET]` | Create a PRD through systematic discovery |
| `/grill-me [TICKET]` | Stress-test a plan through questioning |
| `/tdd [TICKET]` | Implement with test-driven development |
| `/triage-issue [TICKET]` | Investigate bugs and create fix plans |
| `/improve-codebase-architecture [TICKET]` | Find architectural improvements |
| `/deploy-vercel [TICKET]` | Deploy to Vercel step by step |

See [CLAUDE.md](CLAUDE.md) for full contributor/agent instructions. The current feature (the
KIWI House site) is documented under [`documents/FEAT-1/`](documents/FEAT-1/).

---

## License

MIT

# PRD — KIWI House: Taichung Short-Stay Website (Frontend)

- **Ticket:** FEAT-1
- **Status:** Approved for build
- **Scope:** Frontend only. No backend, no auth pages, no real payments.
- **Author:** Product + Engineering (with designer & engineer research agents)
- **Last updated:** 2026-07-09

---

## 1. Summary

Build the public-facing marketing + reservation frontend for **KIWI House**, a
short-stay / B&B brand with **two residences in Taichung, Taiwan**:

| Key | Name (EN / ZH) | District | Address |
|-----|----------------|----------|---------|
| `civic-skyline` | Civic Skyline Residence / 市政一號院 | Xitun (西屯區) | 台中市西屯區市政路 |
| `sanhe-courtyard` | Sanhe Courtyard / 三和小院 | Nantun (南屯區) | 臺中市南屯區三厝里三和街 |

The site is a **single-page, tabbed application** with a **tech-aesthetic, dark-first**
visual identity. The centerpiece is an animated **map hero** ("Location Selection") that
presents Taiwan with Taichung highlighted and the two residences as glowing, interactive
beacons. The site is **multilingual (zh / en / ja / fr / de)** via client-side i18n.

This release delivers a polished, production-quality **frontend shell + all four tabs**.
Login/Register and every backend concern are explicitly out of scope.

---

## 2. Goals & non-goals

### Goals
1. A striking, animated **map-based location selector** that is the "front door" of the brand.
2. Four working tabs: **Locations**, **Neighborhood**, **Reserve**, **Contact**.
3. Full **internationalization** across 5 languages from static JSON.
4. **Dark/light theme** toggle, defaulting to dark.
5. **Language switcher** (globe icon) + a non-functional **Log in / Sign up** entry point.
6. A **booking flow** that lets a guest pick a residence and a date range, then logs the
   result (start, end, total) to the console at a fixed **NT$2,000/night**.
7. Ship as a real page in the existing Next.js 15 (App Router) frontend workspace.

### Non-goals (this release)
- No Login/Register **pages** (header button is present but inert / links to a stub).
- No backend, database, API, or real reservation persistence.
- No payment processing.
- No email delivery from the Contact form (client-side only; logs/no-op on submit).
- No SEO-critical SSR of translated copy (client-side i18n is acceptable here).

---

## 3. Users & primary flows

**Primary user:** a traveler evaluating a Taichung stay.

1. **Discover** — lands on the Locations tab, sees Taiwan with two glowing beacons in
   Taichung; hovers/taps a beacon to preview the residence photo + summary.
2. **Learn** — opens Neighborhood to read what surrounds each residence (image + text).
3. **Reserve** — opens Reserve, picks a residence + check-in/out dates, sees the computed
   total, and confirms (logged to console for now).
4. **Contact** — opens Contact to send a question (email address shown; subject + message
   fields present).
5. **Personalize** — switches language and theme at any time from the header.

---

## 4. Information architecture

Top **header** (sticky), persistent across tabs:

- **Left:** brand mark ("KIWI House").
- **Center:** tab navigation — Locations · Neighborhood · Reserve · Contact.
- **Right (utilities):** globe **language switcher** · **theme toggle** (dark default) ·
  **Log in / Sign up** button (inert).

Tabs switch content in place (no route change required). Mobile collapses the center tabs
into an accessible menu; utilities remain reachable.

---

## 5. Feature requirements

### 5.1 Tab 1 — Locations (map hero) — _the flagship_

Design concept: **"Silicon Island / Beacon."** Taiwan reads as a hybrid topographic
survey + PCB board; the two residences are beacons that ignite on approach.

- Render a **vector Taiwan map** (main island) with a clear, glowing coastline. Interior
  is stylized (structural county borders, subtle grid, drifting particles, a slow scanline).
- **Highlight the Taichung City boundary** with a brighter green stroke carrying a
  **"flowing light"** (animated dash) effect.
- Place **two beacons** for the residences. Idle = cool **green** with a soft glow and a
  gentle pulse/sonar. On **hover/focus**, the beacon transitions **green → amber**, a
  **connector line draws** to the right, and a **photo + summary panel** reveals.
- **Un-hover** reverses gracefully; **click/tap latches** a selection (touch-friendly).
- Each residence shows: name, district, a real **coordinate readout**, a short tagline,
  and CTAs ("View neighborhood" → Tab 2, "Reserve now" → Tab 3).
- Full **entrance animation** when the tab loads (coastline draws on → Taichung → beacons
  power on → headline). Honors `prefers-reduced-motion`.
- Responsive: desktop split (map left / panel right); tablet/mobile stacks with the
  detail as a bottom sheet.

> Geographic note: Xitun and Nantun are adjacent, so at full-island scale the two true
> points nearly overlap. The beacons are therefore drawn with a **deliberate stylized
> separation** for interactivity, while the panel shows each residence's **real
> coordinates**. This is an intentional design decision.

### 5.2 Tab 2 — Neighborhood (environment)

- For **each** residence: hero image + several paragraphs describing the surroundings, a
  short **"In the residence"** amenity list, and a **"Getting around"** transit list.
- Image + text layout, alternating sides on desktop; stacked on mobile.
- All copy is translatable.

### 5.3 Tab 3 — Reserve (booking)

- **Residence selector** (2 options).
- **Date-range picker** (check-in / check-out), past dates disabled, 2-month view on desktop.
- Live summary: **nights × NT$2,000 = total**.
- **"Confirm reservation"** button: on click, `console.log({ property, from, to, nights, total })`.
  No backend call. Button disabled until a residence + valid range are chosen.

### 5.4 Tab 4 — Contact

- Show a single **email** address (mailto).
- **Subject** input + **Message** textarea + **Send** button.
- On submit: client-side only (log / friendly toast). No email is actually sent.

### 5.5 Header utilities

- **Language switcher:** globe icon → menu of 中文 / English / 日本語 / Français / Deutsch.
  Persists to `localStorage`. Default **zh** on first server render to avoid hydration
  mismatch, then hydrates to the stored/selected locale.
- **Theme toggle:** sun/moon; **dark by default**; persists via `next-themes`.
- **Log in / Sign up:** visible button; inert this release (no page).

---

## 6. Internationalization

- Library: **react-i18next** (+ i18next + browser-languagedetector). Client-side only, no
  locale-prefixed routing.
- Locales: **zh (default/fallback), en, ja, fr, de**. One static JSON namespace per locale,
  bundled at build time (offline-safe).
- All visible strings — nav, headers, property names/descriptions, amenities, transit,
  booking labels, contact labels — come from the locale JSON. Numbers/currency formatted
  per-locale where reasonable (`NT$`).

---

## 7. Visual & motion design (summary of design spec)

- **Palette:** deep green-charcoal neutrals; desaturated teal for map structure; a
  **green → amber** beacon pair as the only saturated accents. (Full token table lives in
  the design spec / `globals.css`.)
- **Type:** Geist Sans (UI) + Geist Mono (HUD/data/coordinates), with CJK fallbacks;
  headings use heavy weight + wide tracking for a mechanical feel.
- **Glow:** static structural glow via an SVG `feGaussianBlur` neon filter; animated beacon
  glow via stacked CSS `drop-shadow` (compositor-friendly).
- **Flow:** `stroke-dasharray`/`dashoffset` "comet" on the Taichung boundary; CSS keyframes
  for pulse/sonar/particles/scanline; GPU-only properties (`transform`/`opacity`/`filter`).
- **Motion tokens:** durations 120/200/320/520/900ms; expo-out entrance
  `cubic-bezier(0.16,1,0.3,1)`, overshoot beacon pop `cubic-bezier(0.34,1.56,0.64,1)`.
- **A11y:** beacons are real buttons with `aria-label`, keyboard operable, visible focus;
  reveal is not hover-only; reduced-motion path keeps static glows + simple crossfades.

---

## 8. Technical decisions (validated in research)

| Area | Decision | Rationale |
|------|----------|-----------|
| Framework | Next.js 15 App Router + React 18 + TS (existing) | Already the repo baseline. |
| UI kit | **shadcn/ui** on **Tailwind v4** | Requested; token-driven; themes cleanly. |
| Map | **d3-geo + topojson-client**, data from **taiwan-atlas** (MIT, MOI open data), **pre-rendered to static SVG paths at build time** | Full control of glow/animation; one projection reused for paths + dots; heavy TopoJSON stays out of the client bundle. |
| Animation | **Framer Motion** (orchestration/hover/reveal) + **CSS keyframes** (ambient loops) | React-idiomatic; loops stay cheap on the compositor. |
| i18n | **react-i18next** | Client-side, no routing, static JSON — matches the app shape. |
| Booking | **react-day-picker v9** via shadcn `Calendar` (`mode="range"`) + `date-fns` | Build-from-scratch; no 3rd-party booking SaaS/backend. |
| Theme | **next-themes** (`attribute="class"`, `defaultTheme="dark"`) | Standard; no flash-of-wrong-theme. |

**Map data licensing:** boundaries derived from Taiwan Ministry of the Interior (內政部)
open data via the MIT-licensed `taiwan-atlas`; attribute MOI. No commercial-restricted
sources (GADM) and no key/tile services (Mapbox/Leaflet) are used.

**Images:** placeholder modern-interior/city photos (bundled or reputable web images),
clearly swappable for real KIWI House photography. Documented as placeholders.

---

## 9. Success criteria

1. All four tabs function and are fully translated across 5 locales.
2. The map hero renders Taiwan + a highlighted, glowing Taichung and two interactive
   beacons with the hover→reveal choreography, at 60fps on a modern laptop.
3. Theme toggle works with no flash; dark is the default.
4. Booking computes `nights × 2000` correctly and logs a well-formed object on confirm.
5. `npm run build` and `npm run lint` pass; no console errors on load; no horizontal scroll.
6. Layout is usable on mobile (≥360px), tablet, and desktop.

## 10. Open items / future work

- Real Login/Register pages + auth backend.
- Real reservation persistence, availability, and payments (backend).
- Real Contact delivery (email service / backend).
- Replace placeholder imagery with real photography; confirm exact addresses/coordinates.
- Optional: locale-prefixed routing + SSR translations if SEO becomes a priority.

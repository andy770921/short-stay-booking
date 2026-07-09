# Development Plan — KIWI House (FEAT-1)

Companion to [`../plans/PRD.md`](../plans/PRD.md). Frontend only, in the `frontend/` workspace.

---

## 1. Dependencies (installed)

Runtime: `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `next-themes`,
`framer-motion`, `geist`, `d3-geo`, `topojson-client`, `taiwan-atlas`, `i18next`,
`react-i18next`, `i18next-browser-languagedetector`, `date-fns`.
Dev/tooling: `tailwindcss@4`, `@tailwindcss/postcss`, `postcss`, `tw-animate-css`,
`@types/d3-geo`, `@types/topojson-client`, `@types/geojson`.
shadcn components pulled on demand: `button`, `tabs`, `calendar`, `select`, `input`,
`textarea`, `label`, `popover`, `card`, `dropdown-menu`, `sonner` (toast).

---

## 2. Target file layout (`frontend/src`)

```
app/
  layout.tsx              # fonts, <html> dark default, providers, globals.css
  globals.css             # Tailwind v4 + shadcn tokens + brand tokens + keyframes (DONE)
  page.tsx                # renders <SiteShell/> (client)
  providers.tsx           # ThemeProvider + I18nProvider (+ existing TanStack)
components/
  ui/                     # shadcn primitives
  site-shell.tsx          # header + tabs + tab panels (client, owns active tab + selection)
  header/
    site-header.tsx
    language-switcher.tsx
    theme-toggle.tsx
  tabs/
    locations-tab.tsx     # map hero
    neighborhood-tab.tsx
    reserve-tab.tsx
    contact-tab.tsx
features/locations/
  taiwan-map.tsx          # the animated SVG map (client)
  beacon.tsx              # a single interactive beacon (button)
  property-panel.tsx      # right-side / bottom-sheet reveal
  map-data.ts            # GENERATED: SVG path strings + projected coords (static)
i18n/
  index.ts                # i18next init (singleton)
  locales/{zh,en,ja,fr,de}.json
lib/
  utils.ts                # cn() (DONE)
  properties.ts           # property registry (ids, coords, image keys, pin positions)
scripts/
  generate-map.mjs        # build-time: taiwan-atlas -> map-data.ts
```

---

## 3. Build phases

### Phase A — Foundation (DONE / in progress)
- [x] Tailwind v4 + PostCSS + `cn()` + `components.json`.
- [x] `globals.css` with the design palette (dark default) + map keyframes.
- [ ] Fonts (Geist Sans/Mono via `geist`), `layout.tsx` (`lang`, `suppressHydrationWarning`,
      `dark` default), providers (next-themes + i18next).
- [ ] Add shadcn UI primitives.

### Phase B — Map data
- [ ] `scripts/generate-map.mjs`: exclude Kinmen/Matsu/Penghu, `geoMercator().fitSize` to
      main island (viewBox ~760×1000), emit: merged Taiwan outline path, county structural
      paths, Taichung (`COUNTYCODE 66000`) path, Taichung centroid/bbox, projected coords
      for both addresses. Write `features/locations/map-data.ts`.
- [ ] Run once; commit generated file. (Not wired into `next build` — output is static.)

### Phase C — i18n
- [ ] `i18n/index.ts` init (fallback zh, localStorage detection).
- [ ] 5 locale JSONs from the English source of truth (nav, header, 4 tabs, property copy).
- [ ] `LanguageSwitcher` (globe dropdown), persists locale; `mounted` guard.

### Phase D — Shell & header
- [ ] `SiteShell` owns `activeTab` + `selectedProperty`; renders header + tab content with
      `AnimatePresence` transitions.
- [ ] `SiteHeader` (brand, tabs, utilities), `ThemeToggle`, `LanguageSwitcher`, inert
      Log in / Sign up button. Responsive collapse.

### Phase E — Tab 1 (map hero) — highest effort
- [ ] `TaiwanMap`: layered SVG (grid/particles/scanline/vignette, coastline neon filter,
      county structure, Taichung highlight + comet flow), entrance timeline (Framer Motion),
      CSS ambient loops.
- [ ] `Beacon`: accessible button, green↔amber, pulse/sonar, hover/focus/selected states.
- [ ] `PropertyPanel`: connector line draw + photo/summary reveal; bottom sheet on mobile.
- [ ] Wire CTAs to Tabs 2 & 3.

### Phase F — Tabs 2–4
- [ ] Neighborhood: per-property image + text + amenities + transit (translated).
- [ ] Reserve: residence select + `Calendar` range + live total + confirm → `console.log`.
- [ ] Contact: email (mailto) + subject + message + send (client-side toast).

### Phase G — Verify
- [ ] `npm run build` + `npm run lint` clean; typecheck passes.
- [ ] Run dev server, screenshot the hero (desktop + mobile widths), check console clean,
      verify theme + language switching + booking log.
- [ ] Sanity-check reduced-motion and keyboard navigation of beacons.

---

## 4. Key implementation notes / gotchas

- **d3-geo coord order is `[lng, lat]`**; reuse **one** projection instance for paths + dots.
- Use **unprojected** `counties-10t.json` (not the `-mercator-` variant).
- Keep Framer Motion / map / calendar in **client leaf components**; layout/page stay light.
- `next-themes`: `suppressHydrationWarning` on `<html>`; `mounted` guard in the toggle icon.
- react-i18next renders client-side → render a fixed default (zh) on server, swap on mount.
- react-day-picker **v9** API (`DateRange` from `react-day-picker`); use
  `differenceInCalendarDays` and guard `from && to`.
- Configure `next.config.ts` `images.remotePatterns` if using remote placeholder images.
- Everything offline: no runtime map tiles, no API keys, no external booking service.

## 5. Rollback / safety

- Work is additive within `frontend/`; the only replaced file is `app/page.tsx` (was a
  health-check demo). Boilerplate TanStack provider is retained (harmless).
- No secrets, no network writes, no pushes. Commits only on request.

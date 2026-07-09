'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import { PROPERTIES, type Property, type PropertyId } from '@/lib/properties';
import { Beacon } from './beacon';
import {
  COUNTY_PATHS,
  MAP_VIEWBOX,
  TAICHUNG_BBOX,
  TAICHUNG_CENTROID,
  TAICHUNG_PATH,
  TAIWAN_OUTLINE,
} from './map-data';

const { width: W, height: H } = MAP_VIEWBOX;
const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

// Deterministic particle field (no Math.random → SSR-safe, no hydration drift).
const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  cx: 90 + ((i * 149) % 560),
  cy: 110 + ((i * 213) % 800),
  r: 0.6 + (i % 3) * 0.5,
  dur: 22 + (i % 7) * 3,
  delay: -(i % 11),
  dx: (i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 4),
  dy: -(14 + (i % 6) * 5),
}));

interface TaiwanMapProps {
  hoveredId: PropertyId | null;
  selectedId: PropertyId | null;
  onHover: (id: PropertyId | null) => void;
  onSelect: (id: PropertyId) => void;
}

export function TaiwanMap({ hoveredId, selectedId, onHover, onSelect }: TaiwanMapProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const activeId = hoveredId ?? selectedId;
  const activeProperty: Property | undefined = PROPERTIES.find((p) => p.id === activeId);

  const drawTransition = (delay: number, duration: number) =>
    reduce
      ? { duration: 0 }
      : { pathLength: { duration, ease: EXPO_OUT, delay }, opacity: { duration: 0.4, delay } };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full select-none"
      role="group"
      aria-label={t('locations.title')}
    >
      <defs>
        <filter id="yc-neon" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b2" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b1" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
          </feMerge>
        </filter>
        <radialGradient id="yc-land" cx="42%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#0d1a1d" />
          <stop offset="100%" stopColor="#060f11" />
        </radialGradient>
        <radialGradient id="yc-focus" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(47,235,164,0.10)" />
          <stop offset="100%" stopColor="rgba(47,235,164,0)" />
        </radialGradient>
        <linearGradient id="yc-scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(120,230,200,0)" />
          <stop offset="50%" stopColor="var(--scanline)" />
          <stop offset="100%" stopColor="rgba(120,230,200,0)" />
        </linearGradient>
        <radialGradient id="yc-vignette" cx="46%" cy="44%" r="62%">
          <stop offset="55%" stopColor="rgba(5,9,10,0)" />
          <stop offset="100%" stopColor="var(--bg-void)" />
        </radialGradient>
        <pattern id="yc-grid-sea" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="var(--grid)" strokeWidth="0.5" />
        </pattern>
        <pattern id="yc-grid-land" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke="rgba(90,210,180,0.09)" strokeWidth="0.5" />
        </pattern>
        <clipPath id="yc-land-clip">
          <path d={TAIWAN_OUTLINE} />
        </clipPath>
      </defs>

      {/* Sea grid + coordinate frame */}
      <rect x="0" y="0" width={W} height={H} fill="url(#yc-grid-sea)" opacity="0.7" />

      {/* Land substrate (clipped to the island silhouette) */}
      <g clipPath="url(#yc-land-clip)">
        <rect x="0" y="0" width={W} height={H} fill="url(#yc-land)" />
        <rect x="0" y="0" width={W} height={H} fill="url(#yc-grid-land)" />
        <rect
          x={TAICHUNG_CENTROID.x - 220}
          y={TAICHUNG_CENTROID.y - 220}
          width={440}
          height={440}
          fill="url(#yc-focus)"
        />
        {PARTICLES.map((p, i) => (
          <circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r={p.r}
            fill="var(--green)"
            style={
              {
                opacity: 0.25,
                '--dx': `${p.dx}px`,
                '--dy': `${p.dy}px`,
                animation: `yc-drift ${p.dur}s ease-in-out ${p.delay}s infinite`,
              } as React.CSSProperties
            }
          />
        ))}
        <rect
          x="0"
          y="-160"
          width={W}
          height="160"
          fill="url(#yc-scan)"
          style={{ mixBlendMode: 'screen', animation: 'yc-scan 9s linear 1.5s infinite' }}
        />
      </g>

      {/* Structural county lines */}
      <g fill="none" stroke="var(--coast-dim)" strokeWidth="0.6" opacity="0.4">
        {COUNTY_PATHS.map((c) => (
          <path key={c.code} d={c.d} />
        ))}
      </g>

      {/* Taiwan coastline — glow underlay + drawn-on body */}
      <path
        d={TAIWAN_OUTLINE}
        fill="none"
        stroke="var(--coast-glow)"
        strokeWidth="3.5"
        filter="url(#yc-neon)"
        opacity="0.9"
      />
      <motion.path
        d={TAIWAN_OUTLINE}
        fill="none"
        stroke="var(--coast)"
        strokeWidth="1.3"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.95 }}
        transition={drawTransition(0.25, 1.5)}
      />

      {/* Taichung — highlighted region + boundary + flowing comets */}
      <path d={TAICHUNG_PATH} fill="var(--green)" opacity="0.06" />
      <path
        d={TAICHUNG_PATH}
        fill="none"
        stroke="var(--green-glow)"
        strokeWidth="5"
        filter="url(#yc-neon)"
        opacity="0.85"
      />
      <motion.path
        d={TAICHUNG_PATH}
        fill="none"
        stroke="var(--green)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.9 }}
        transition={drawTransition(1.05, 0.8)}
      />
      {!reduce && (
        <>
          <path
            d={TAICHUNG_PATH}
            fill="none"
            stroke="var(--green-core)"
            strokeWidth="2"
            pathLength={100}
            style={{
              strokeDasharray: '16 84',
              strokeDashoffset: 100,
              mixBlendMode: 'screen',
              animation: 'yc-flow 4.2s linear 1.7s infinite',
            }}
          />
          <path
            d={TAICHUNG_PATH}
            fill="none"
            stroke="var(--green)"
            strokeWidth="4"
            pathLength={100}
            opacity="0.5"
            style={{
              strokeDasharray: '10 90',
              strokeDashoffset: 100,
              mixBlendMode: 'screen',
              animation: 'yc-flow 4.2s linear 3.9s infinite',
            }}
          />
        </>
      )}

      {/* Reticle brackets framing Taichung */}
      <TaichungReticle />

      {/* Taichung label + coordinate readout */}
      <text
        x={TAICHUNG_CENTROID.x + 26}
        y={TAICHUNG_CENTROID.y - 6}
        fill="var(--text-mid)"
        fontSize="13"
        letterSpacing="3"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        臺中 · TAICHUNG
      </text>
      <text
        x={TAICHUNG_CENTROID.x + 26}
        y={TAICHUNG_CENTROID.y + 11}
        fill="var(--text-lo)"
        fontSize="9.5"
        letterSpacing="1.5"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        24.15°N 120.67°E
      </text>

      {/* Connector trace to the panel for the active beacon */}
      <AnimatePresence>
        {activeProperty && (
          <motion.g
            key={activeProperty.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.path
              d={`M ${activeProperty.pin.x} ${activeProperty.pin.y} H ${W - 16}`}
              fill="none"
              stroke="var(--amber)"
              strokeWidth="1.4"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduce ? 0 : 0.42, ease: EXPO_OUT }}
              style={{ filter: 'drop-shadow(0 0 4px var(--amber-glow))' }}
            />
            <circle
              cx={W - 16}
              cy={activeProperty.pin.y}
              r="3.5"
              fill="var(--amber)"
              style={{ filter: 'drop-shadow(0 0 6px var(--amber-glow))' }}
            />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Beacons */}
      {PROPERTIES.map((p, i) => (
        <motion.g
          key={p.id}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: reduce ? 0 : 1.55 + i * 0.18 }}
        >
          <Beacon
            property={p}
            label={t(`property.${p.id}.name`)}
            active={activeId === p.id}
            dimmed={activeId !== null && activeId !== p.id}
            onHover={onHover}
            onSelect={onSelect}
          />
        </motion.g>
      ))}

      {/* Vignette */}
      <rect x="0" y="0" width={W} height={H} fill="url(#yc-vignette)" pointerEvents="none" />
    </svg>
  );
}

function TaichungReticle() {
  const { x, y, width, height } = TAICHUNG_BBOX;
  const pad = 14;
  const len = 16;
  const x0 = x - pad;
  const y0 = y - pad;
  const x1 = x + width + pad;
  const y1 = y + height + pad;
  const corners = [
    `M ${x0} ${y0 + len} V ${y0} H ${x0 + len}`,
    `M ${x1 - len} ${y0} H ${x1} V ${y0 + len}`,
    `M ${x1} ${y1 - len} V ${y1} H ${x1 - len}`,
    `M ${x0 + len} ${y1} H ${x0} V ${y1 - len}`,
  ];
  return (
    <g fill="none" stroke="var(--green)" strokeWidth="1" opacity="0.45">
      {corners.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

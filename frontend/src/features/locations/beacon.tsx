'use client';

import type { CSSProperties, KeyboardEvent } from 'react';
import type { Property, PropertyId } from '@/lib/properties';

interface BeaconProps {
  property: Property;
  label: string;
  active: boolean;
  dimmed: boolean;
  onHover: (id: PropertyId | null) => void;
  onSelect: (id: PropertyId) => void;
}

/** A single interactive residence beacon rendered inside the map SVG. */
export function Beacon({ property, label, active, dimmed, onHover, onSelect }: BeaconProps) {
  const { x, y } = property.pin;
  const accent = active ? 'var(--amber)' : 'var(--green)';
  const core = active ? 'var(--amber-core)' : 'var(--green-core)';
  const glow = active ? 'var(--amber-glow)' : 'var(--green-glow)';

  const coreStyle: CSSProperties = {
    fill: accent,
    filter: `drop-shadow(0 0 2px ${core}) drop-shadow(0 0 6px ${glow}) drop-shadow(0 0 16px ${glow})`,
    transition: 'fill 260ms cubic-bezier(0.4,0,0.2,1), filter 260ms cubic-bezier(0.4,0,0.2,1)',
    transformBox: 'fill-box',
    transformOrigin: 'center',
    animation: 'yc-breathe 2.4s cubic-bezier(0.45,0,0.55,1) infinite',
  };

  const ringStyle = (delay: string): CSSProperties => ({
    fill: 'none',
    stroke: accent,
    strokeWidth: 1.4,
    transformBox: 'fill-box',
    transformOrigin: 'center',
    transition: 'stroke 260ms',
    animation: `yc-sonar ${active ? '2.2s' : '2.9s'} cubic-bezier(0,0.55,0.45,1) infinite`,
    animationDelay: delay,
  });

  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(property.id);
    }
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      transform={`translate(${x} ${y})`}
      style={{
        cursor: 'pointer',
        opacity: dimmed ? 0.4 : 1,
        transition: 'opacity 220ms cubic-bezier(0.4,0,0.2,1)',
        outline: 'none',
      }}
      onMouseEnter={() => onHover(property.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(property.id)}
      onBlur={() => onHover(null)}
      onClick={() => onSelect(property.id)}
      onKeyDown={onKeyDown}
    >
      {/* Generous invisible hit target (~52px) for pointer + touch. */}
      <circle r={26} fill="transparent" />
      <circle r={6} style={ringStyle('0s')} />
      <circle r={6} style={ringStyle('1.45s')} />
      {/* focus / active reticle */}
      <circle
        r={11}
        fill="none"
        stroke={accent}
        strokeWidth={1}
        style={{ opacity: active ? 0.7 : 0, transition: 'opacity 220ms, stroke 260ms' }}
      />
      <circle r={5} style={coreStyle} />
      <circle r={2} fill={core} style={{ transition: 'fill 260ms' }} />
    </g>
  );
}

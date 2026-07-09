import { PROJECTED_POINTS, type ProjectedPoint } from '@/features/locations/map-data';

export type PropertyId = 'civic-skyline' | 'sanhe-courtyard';

export interface Property {
  id: PropertyId;
  images: { hero: string; living: string; bed: string };
  /**
   * Beacon position in map SVG space (viewBox 760×1000). Stylized: the two
   * districts are adjacent and overlap at full-island scale, so the pins are
   * separated for interactivity while the panel shows the real coordinates.
   */
  pin: { x: number; y: number };
  /** Real projected point + lng/lat (from generated map-data). */
  geo: ProjectedPoint;
  pricePerNight: number;
}

/** Fixed nightly rate for this release (TWD). */
export const PRICE_PER_NIGHT = 2000;

export const PROPERTIES: Property[] = [
  {
    id: 'civic-skyline',
    images: {
      hero: '/images/properties/civic-hero.jpg',
      living: '/images/properties/civic-living.jpg',
      bed: '/images/properties/civic-bed.jpg',
    },
    pin: { x: 302, y: 300 },
    geo: PROJECTED_POINTS['civic-skyline'],
    pricePerNight: PRICE_PER_NIGHT,
  },
  {
    id: 'sanhe-courtyard',
    images: {
      hero: '/images/properties/sanhe-hero.jpg',
      living: '/images/properties/sanhe-living.jpg',
      bed: '/images/properties/sanhe-bed.jpg',
    },
    pin: { x: 286, y: 368 },
    geo: PROJECTED_POINTS['sanhe-courtyard'],
    pricePerNight: PRICE_PER_NIGHT,
  },
];

export const CONTACT_EMAIL = 'hello@kiwihouse.tw';

export const getProperty = (id: PropertyId): Property =>
  PROPERTIES.find((p) => p.id === id) ?? PROPERTIES[0];

/** Format a projected point's real lat/lng as a HUD coordinate readout. */
export const formatCoordinates = (geo: ProjectedPoint): string =>
  `${geo.lat.toFixed(3)}°N ${geo.lng.toFixed(3)}°E`;

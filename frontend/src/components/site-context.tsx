'use client';

import { createContext, useContext } from 'react';
import type { PropertyId } from '@/lib/properties';

export type TabKey = 'locations' | 'neighborhood' | 'reserve' | 'contact';
export const TAB_ORDER: TabKey[] = ['locations', 'neighborhood', 'reserve', 'contact'];

interface SiteContextValue {
  tab: TabKey;
  setTab: (tab: TabKey) => void;
  /** Property the user drilled into; used to pre-focus Neighborhood / Reserve. */
  focusProperty: PropertyId | null;
  setFocusProperty: (id: PropertyId | null) => void;
  /** Navigate to a tab, optionally focusing a property. */
  goTo: (tab: TabKey, property?: PropertyId) => void;
}

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within <SiteContext.Provider>');
  return ctx;
}

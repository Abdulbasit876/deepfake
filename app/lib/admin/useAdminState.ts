'use client';

import { useEffect, useState } from 'react';
import { adminDemoStore } from './demo-store';
import { createInitialDemoState } from './mock-data';
import { AdminDemoState } from './types';

/**
 * Subscribes a client component to the localStorage-backed admin demo store.
 * Always initializes with default state so SSR and initial client render match,
 * then hydrates persisted localStorage edits inside useEffect.
 */
export function useAdminState(): { state: AdminDemoState; hydrated: boolean } {
  const [state, setState] = useState<AdminDemoState>(() => createInitialDemoState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(adminDemoStore.getState());
    setHydrated(true);
    return adminDemoStore.subscribe(() => {
      setState(adminDemoStore.getState());
    });
  }, []);

  return { state, hydrated };
}

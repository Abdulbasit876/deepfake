import { ADMIN_STORAGE_KEYS } from './constants';
import { createInitialDemoState } from './mock-data';
import { AdminDemoState } from './types';

type Listener = () => void;

const listeners = new Set<Listener>();
let memoryState: AdminDemoState | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

/**
 * LocalStorage-backed demo state store for the Admin Panel.
 * Keeps frontend edits across page refreshes without touching any backend or database.
 */
export const adminDemoStore = {
  getState(): AdminDemoState {
    if (typeof window === 'undefined') {
      return createInitialDemoState();
    }
    if (memoryState) {
      return memoryState;
    }
    try {
      const raw = window.localStorage.getItem(ADMIN_STORAGE_KEYS.state);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminDemoState;
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.plans)) {
          memoryState = parsed;
          return memoryState;
        }
      }
    } catch {
      // Fall back to fresh demo data if localStorage is unavailable or malformed
    }
    memoryState = createInitialDemoState();
    this.persist(memoryState);
    return memoryState;
  },

  setState(updater: (prev: AdminDemoState) => AdminDemoState): AdminDemoState {
    const next = updater(this.getState());
    memoryState = next;
    this.persist(next);
    notify();
    return next;
  },

  persist(state: AdminDemoState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(ADMIN_STORAGE_KEYS.state, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  },

  reset(): AdminDemoState {
    const fresh = createInitialDemoState();
    memoryState = fresh;
    this.persist(fresh);
    notify();
    return fresh;
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};


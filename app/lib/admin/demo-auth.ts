import {
  ADMIN_STORAGE_KEYS,
  DEMO_ADMIN_CREDENTIALS,
  getInitials,
} from './constants';
import { DemoAuthSession } from './types';

/**
 * Frontend-only demo authentication abstraction.
 *
 * IMPORTANT: This is NOT production-secure authentication.
 * Replace login/logout/getSession with real backend HTTP-only session or JWT auth
 * and server-side RBAC in the backend integration phase.
 */
export const adminAuthService = {
  getSession(): DemoAuthSession | null {
    if (typeof window === 'undefined') return null;
    try {
      const localRaw = window.localStorage.getItem(ADMIN_STORAGE_KEYS.session);
      const sessionRaw = window.sessionStorage.getItem(ADMIN_STORAGE_KEYS.session);
      const raw = localRaw || sessionRaw;
      if (!raw) return null;
      return JSON.parse(raw) as DemoAuthSession;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  },

  login(
    email: string,
    password: string,
    rememberMe: boolean
  ): { ok: true; session: DemoAuthSession } | { ok: false; error: string } {
    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail !== DEMO_ADMIN_CREDENTIALS.email.toLowerCase() ||
      password !== DEMO_ADMIN_CREDENTIALS.password
    ) {
      return {
        ok: false,
        error: 'Invalid demo credentials. Use admin@deepscan.com / admin123.',
      };
    }

    const session: DemoAuthSession = {
      email: DEMO_ADMIN_CREDENTIALS.email,
      name: DEMO_ADMIN_CREDENTIALS.name,
      role: DEMO_ADMIN_CREDENTIALS.role,
      initials: DEMO_ADMIN_CREDENTIALS.initials,
      rememberMe,
      loggedInAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
      const serialized = JSON.stringify(session);
      window.localStorage.removeItem(ADMIN_STORAGE_KEYS.session);
      window.sessionStorage.removeItem(ADMIN_STORAGE_KEYS.session);
      if (rememberMe) {
        window.localStorage.setItem(ADMIN_STORAGE_KEYS.session, serialized);
      } else {
        window.sessionStorage.setItem(ADMIN_STORAGE_KEYS.session, serialized);
      }
    }

    return { ok: true, session };
  },

  updateSessionProfile(name: string, email: string): void {
    if (typeof window === 'undefined') return;
    const current = this.getSession();
    if (!current) return;
    const updated: DemoAuthSession = {
      ...current,
      name,
      email,
      initials: getInitials(name),
    };
    const target = current.rememberMe ? window.localStorage : window.sessionStorage;
    target.setItem(ADMIN_STORAGE_KEYS.session, JSON.stringify(updated));
  },

  logout(): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(ADMIN_STORAGE_KEYS.session);
    window.sessionStorage.removeItem(ADMIN_STORAGE_KEYS.session);
  },
};


export interface ApiErrorPayload {
  detail?: string;
  errors?: Record<string, string[] | string>;
}

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(status: number, message: string, errors: Record<string, string[] | string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = Object.fromEntries(
      Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v : [String(v)]])
    );
  }
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');

// Access tokens stay strictly in memory (never stored in localStorage).
let inMemoryAccessToken: string | null = null;
let inMemoryCsrfToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : inMemoryCsrfToken;
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCsrfCookie();
  if (existing) return existing;
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/csrf/`, {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { csrfToken?: string };
    if (data.csrfToken) {
      inMemoryCsrfToken = data.csrfToken;
      return data.csrfToken;
    }
  } catch {
    return null;
  }
  return readCsrfCookie();
}

async function trySilentRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const csrf = await ensureCsrfToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (csrf) headers['X-CSRFToken'] = csrf;

      const res = await fetch(`${API_BASE_URL}/api/v1/auth/token/refresh/`, {
        method: 'POST',
        credentials: 'include',
        headers,
      });
      if (!res.ok) {
        inMemoryAccessToken = null;
        return null;
      }
      const data = (await res.json()) as { access?: string };
      inMemoryAccessToken = data.access ?? null;
      return inMemoryAccessToken;
    } catch {
      inMemoryAccessToken = null;
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  csrf?: boolean;
  retryOn401?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, csrf = method !== 'GET', retryOn401 = true } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth && inMemoryAccessToken) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  if (csrf) {
    const token = readCsrfCookie();
    if (token) headers['X-CSRFToken'] = token;
  }

  let res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && retryOn401) {
    const refreshed = await trySilentRefresh();
    if (refreshed) {
      headers.Authorization = `Bearer ${refreshed}`;
      res = await fetch(`${API_BASE_URL}${path}`, {
        method,
        credentials: 'include',
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  let payload: ApiErrorPayload & Record<string, unknown> = {};
  try {
    payload = (await res.json()) as ApiErrorPayload & Record<string, unknown>;
  } catch {
    payload = {};
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      payload.detail || `Request failed (${res.status}).`,
      payload.errors || {}
    );
  }

  if (typeof payload.csrfToken === 'string') {
    setCsrfToken(payload.csrfToken);
  }

  return payload as T;
}

export async function refreshAccessToken(): Promise<string | null> {
  return trySilentRefresh();
}


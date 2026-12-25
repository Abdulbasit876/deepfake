import {
  ApiError,
  apiRequest,
  getAccessToken,
  refreshAccessToken,
  setAccessToken,
  setCsrfToken,
} from '@/lib/api/client';

export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  date_joined: string;
  updated_at: string;
}

interface AuthResponse {
  user: AuthUser;
  access: string;
  csrfToken?: string;
}

export interface RegisterInput {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  terms_accepted: boolean;
}

export interface LoginInput {
  email: string;
  password: string;
  remember_me?: boolean;
}

let cachedUser: AuthUser | null = null;

export function getCachedUser(): AuthUser | null {
  return cachedUser;
}

export function getFirstErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthUser> {
    const data = await apiRequest<AuthResponse>('/api/v1/auth/register/', {
      method: 'POST',
      body: input,
      auth: false,
      csrf: false,
      retryOn401: false,
    });
    setAccessToken(data.access);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    cachedUser = data.user;
    return data.user;
  },

  async login(input: LoginInput): Promise<AuthUser> {
    const data = await apiRequest<AuthResponse>('/api/v1/auth/login/', {
      method: 'POST',
      body: input,
      auth: false,
      csrf: false,
      retryOn401: false,
    });
    setAccessToken(data.access);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    cachedUser = data.user;
    return data.user;
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/api/v1/auth/logout/', {
        method: 'POST',
        auth: false,
        csrf: true,
        retryOn401: false,
      });
    } catch {
      // Clear local session state even if network call fails
    } finally {
      setAccessToken(null);
      cachedUser = null;
    }
  },

  async getMe(): Promise<AuthUser | null> {
    try {
      if (!getAccessToken()) {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          cachedUser = null;
          return null;
        }
      }
      const data = await apiRequest<{ user: AuthUser }>('/api/v1/auth/me/', {
        method: 'GET',
        auth: true,
        csrf: false,
      });
      cachedUser = data.user;
      return data.user;
    } catch {
      cachedUser = null;
      return null;
    }
  },

  async verifyAdmin(): Promise<AuthUser | null> {
    try {
      if (!getAccessToken()) {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          cachedUser = null;
          return null;
        }
      }
      const data = await apiRequest<{ admin: AuthUser }>('/api/v1/admin/me/', {
        method: 'GET',
        auth: true,
        csrf: false,
      });
      cachedUser = data.admin;
      return data.admin;
    } catch {
      return null;
    }
  },

  async updateMe(full_name: string): Promise<AuthUser> {
    const data = await apiRequest<{ user: AuthUser }>('/api/v1/auth/me/', {
      method: 'PATCH',
      body: { full_name },
    });
    cachedUser = data.user;
    return data.user;
  },

  async changePassword(input: {
    current_password: string;
    new_password: string;
    confirm_new_password: string;
  }): Promise<void> {
    await apiRequest('/api/v1/auth/change-password/', {
      method: 'POST',
      body: input,
    });
    setAccessToken(null);
    cachedUser = null;
  },
};


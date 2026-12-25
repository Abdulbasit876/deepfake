import {
  AccountStatus,
  PaymentStatus,
  PlanId,
  PlanStatus,
  SubscriptionStatus,
} from './types';

/**
 * FRONTEND DEMO CONFIGURATION ONLY.
 * Replace with real backend authentication and RBAC before production use.
 */
export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@deepscan.com',
  password: 'admin123',
  name: 'Syed Admin',
  role: 'Platform Administrator (Demo)',
  initials: 'SA',
} as const;

export const ADMIN_STORAGE_KEYS = {
  session: 'deepscan_admin_demo_session_v1',
  state: 'deepscan_admin_demo_state_v1',
} as const;

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', href: '/admin/dashboard', key: 'dashboard' },
  { label: 'Users', href: '/admin/users', key: 'users' },
  { label: 'Plans & Pricing', href: '/admin/plans', key: 'plans' },
  { label: 'Subscriptions', href: '/admin/subscriptions', key: 'subscriptions' },
  { label: 'Payments', href: '/admin/payments', key: 'payments' },
  { label: 'Usage & Limits', href: '/admin/usage', key: 'usage' },
  { label: 'Settings', href: '/admin/settings', key: 'settings' },
] as const;

export const PLAN_BADGE_STYLES: Record<PlanId, string> = {
  FREE: 'bg-slate-100 text-slate-700 border-slate-200',
  PRO: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export const ACCOUNT_STATUS_STYLES: Record<AccountStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Suspended: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

export const SUBSCRIPTION_STATUS_STYLES: Record<SubscriptionStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Expired: 'bg-orange-50 text-orange-700 border-orange-200/80',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

export const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Refunded: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const PLAN_STATUS_STYLES: Record<PlanStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U';
}


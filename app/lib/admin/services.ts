import { addDaysToIsoDate, getInitials } from './constants';
import { adminAuthService } from './demo-auth';
import { adminDemoStore } from './demo-store';
import {
  AccountStatus,
  AdminSettings,
  AdminUser,
  PaymentStatus,
  PaymentTransaction,
  PlanConfig,
  PlanId,
  SubscriptionRecord,
  SubscriptionStatus,
} from './types';

/**
 * Replaceable repository/service layer.
 *
 * Right now every method reads and updates the local frontend demo store.
 * When the real backend APIs are ready, replace the internals of these services
 * without rewriting the Admin UI components.
 */

export const userService = {
  getAll(): AdminUser[] {
    return adminDemoStore.getState().users;
  },

  getById(id: string): AdminUser | undefined {
    return adminDemoStore.getState().users.find((u) => u.id === id);
  },

  updateAccountStatus(id: string, accountStatus: AccountStatus): AdminUser[] {
    const next = adminDemoStore.setState((state) => ({
      ...state,
      users: state.users.map((user) =>
        user.id === id
          ? {
              ...user,
              accountStatus,
              recentActivities: [
                {
                  id: `act-${Date.now()}`,
                  action: `Account ${accountStatus === 'Suspended' ? 'suspended' : 'reactivated'}`,
                  detail: 'Updated by Admin (Demo)',
                  timestamp: 'Just now',
                },
                ...user.recentActivities,
              ],
            }
          : user
      ),
    }));
    return next.users;
  },

  assignPlan(id: string, planId: PlanId): AdminUser[] {
    const today = new Date().toISOString().slice(0, 10);
    const next = adminDemoStore.setState((state) => {
      const targetUser = state.users.find((u) => u.id === id);
      if (!targetUser) return state;

      return {
        ...state,
        users: state.users.map((user) =>
          user.id === id
            ? {
                ...user,
                planId,
                subscriptionStatus: 'Active',
                recentActivities: [
                  {
                    id: `act-${Date.now()}`,
                    action: `Plan changed to ${planId}`,
                    detail: 'Assigned in demo mode',
                    timestamp: 'Just now',
                  },
                  ...user.recentActivities,
                ],
              }
            : user
        ),
        subscriptions: state.subscriptions.map((sub) =>
          sub.userId === id
            ? {
                ...sub,
                planId,
                status: 'Active',
                billingCycle: planId === 'FREE' ? 'Free' : sub.billingCycle === 'Free' ? 'Monthly' : sub.billingCycle,
                expiryDate: planId === 'FREE' ? addDaysToIsoDate(today, 365) : addDaysToIsoDate(today, 30),
                paymentStatus: planId === 'FREE' ? 'Paid' : sub.paymentStatus,
                updatedAt: today,
              }
            : sub
        ),
        recentSubscriptionEvents: [
          {
            id: `ev-${Date.now()}`,
            userName: targetUser.name,
            event: `Assigned ${planId} plan in demo mode`,
            planId,
            timestamp: 'Just now',
          },
          ...state.recentSubscriptionEvents.slice(0, 7),
        ],
      };
    });
    return next.users;
  },
};

export const planService = {
  getAll(): PlanConfig[] {
    return adminDemoStore.getState().plans;
  },

  getById(id: PlanId): PlanConfig | undefined {
    return adminDemoStore.getState().plans.find((p) => p.id === id);
  },

  updatePlan(updated: Omit<PlanConfig, 'updatedAt'>): PlanConfig[] {
    const today = new Date().toISOString().slice(0, 10);
    const next = adminDemoStore.setState((state) => ({
      ...state,
      plans: state.plans.map((plan) =>
        plan.id === updated.id ? { ...updated, updatedAt: today } : plan
      ),
    }));
    return next.plans;
  },

  toggleStatus(id: PlanId): PlanConfig[] {
    const today = new Date().toISOString().slice(0, 10);
    const next = adminDemoStore.setState((state) => ({
      ...state,
      plans: state.plans.map((plan) =>
        plan.id === id
          ? {
              ...plan,
              status: plan.status === 'Active' ? 'Inactive' : 'Active',
              updatedAt: today,
            }
          : plan
      ),
    }));
    return next.plans;
  },
};

export const subscriptionService = {
  getAll(): SubscriptionRecord[] {
    return adminDemoStore.getState().subscriptions;
  },

  getRecentEvents() {
    return adminDemoStore.getState().recentSubscriptionEvents;
  },

  updateStatus(id: string, status: SubscriptionStatus): SubscriptionRecord[] {
    const today = new Date().toISOString().slice(0, 10);
    const next = adminDemoStore.setState((state) => {
      const target = state.subscriptions.find((s) => s.id === id);
      if (!target) return state;
      return {
        ...state,
        subscriptions: state.subscriptions.map((sub) =>
          sub.id === id ? { ...sub, status, updatedAt: today } : sub
        ),
        users: state.users.map((u) =>
          u.id === target.userId ? { ...u, subscriptionStatus: status } : u
        ),
        recentSubscriptionEvents: [
          {
            id: `ev-${Date.now()}`,
            userName: target.userName,
            event: `Subscription marked ${status}`,
            planId: target.planId,
            timestamp: 'Just now',
          },
          ...state.recentSubscriptionEvents.slice(0, 7),
        ],
      };
    });
    return next.subscriptions;
  },

  assignPlan(id: string, planId: PlanId): SubscriptionRecord[] {
    const target = adminDemoStore.getState().subscriptions.find((s) => s.id === id);
    if (!target) return adminDemoStore.getState().subscriptions;
    userService.assignPlan(target.userId, planId);
    return adminDemoStore.getState().subscriptions;
  },

  extendExpiry(id: string, days: number): SubscriptionRecord[] {
    const today = new Date().toISOString().slice(0, 10);
    const next = adminDemoStore.setState((state) => {
      const target = state.subscriptions.find((s) => s.id === id);
      if (!target) return state;
      const baseDate = target.expiryDate > today ? target.expiryDate : today;
      const newExpiry = addDaysToIsoDate(baseDate, days);
      return {
        ...state,
        subscriptions: state.subscriptions.map((sub) =>
          sub.id === id
            ? {
                ...sub,
                expiryDate: newExpiry,
                status: 'Active',
                updatedAt: today,
              }
            : sub
        ),
        users: state.users.map((u) =>
          u.id === target.userId ? { ...u, subscriptionStatus: 'Active' } : u
        ),
        recentSubscriptionEvents: [
          {
            id: `ev-${Date.now()}`,
            userName: target.userName,
            event: `Expiry extended by ${days} days (demo)`,
            planId: target.planId,
            timestamp: 'Just now',
          },
          ...state.recentSubscriptionEvents.slice(0, 7),
        ],
      };
    });
    return next.subscriptions;
  },
};

export const paymentService = {
  getAll(): PaymentTransaction[] {
    return adminDemoStore.getState().payments;
  },

  getByUserId(userId: string): PaymentTransaction[] {
    return adminDemoStore.getState().payments.filter((p) => p.userId === userId);
  },

  updateStatus(id: string, status: PaymentStatus): PaymentTransaction[] {
    const next = adminDemoStore.setState((state) => ({
      ...state,
      payments: state.payments.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
    return next.payments;
  },

  exportToCsv(rows: PaymentTransaction[]): string {
    const headers = [
      'Transaction ID',
      'User Name',
      'User Email',
      'Plan',
      'Amount',
      'Currency',
      'Method',
      'Date',
      'Status',
    ];
    const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const body = rows.map((row) =>
      [
        row.transactionCode,
        row.userName,
        row.userEmail,
        row.planId,
        row.amount,
        row.currency,
        row.method,
        row.date,
        row.status,
      ]
        .map(escape)
        .join(',')
    );
    return [headers.map(escape).join(','), ...body].join('\n');
  },
};

export const usageService = {
  getSummaryFromState(state: ReturnType<typeof adminDemoStore.getState>) {
    const freePlan = state.plans.find((p) => p.id === 'FREE');
    const proPlan = state.plans.find((p) => p.id === 'PRO');

    const totalDetections = state.users.reduce((sum, u) => sum + u.totalDetections, 0);
    const monthlyDetections = state.users.reduce((sum, u) => sum + u.monthlyDetections, 0);
    const freeMonthlyUsage = state.users
      .filter((u) => u.planId === 'FREE')
      .reduce((sum, u) => sum + u.monthlyDetections, 0);
    const proMonthlyUsage = state.users
      .filter((u) => u.planId === 'PRO')
      .reduce((sum, u) => sum + u.monthlyDetections, 0);

    const modalities = state.users.reduce(
      (acc, u) => ({
        image: acc.image + u.modalityBreakdown.image,
        video: acc.video + u.modalityBreakdown.video,
        audio: acc.audio + u.modalityBreakdown.audio,
        document: acc.document + u.modalityBreakdown.document,
      }),
      { image: 0, video: 0, audio: 0, document: 0 }
    );

    const approachingLimits = state.users
      .map((u) => {
        const quota = u.planId === 'FREE' ? freePlan?.monthlyDetectionQuota ?? 10 : proPlan?.monthlyDetectionQuota ?? 250;
        const pct = quota > 0 ? Math.min(100, Math.round((u.monthlyDetections / quota) * 100)) : 0;
        return { user: u, quota, pct };
      })
      .filter((entry) => entry.pct >= 70)
      .sort((a, b) => b.pct - a.pct);

    return {
      totalDetections,
      monthlyDetections,
      freeMonthlyUsage,
      proMonthlyUsage,
      modalities,
      approachingLimits,
      monthlyMetrics: state.monthlyMetrics,
      freeQuota: freePlan?.monthlyDetectionQuota ?? 10,
      proQuota: proPlan?.monthlyDetectionQuota ?? 250,
    };
  },

  getSummary() {
    return this.getSummaryFromState(adminDemoStore.getState());
  },
};

export const settingsService = {
  get(): AdminSettings {
    return adminDemoStore.getState().settings;
  },

  update(nextSettings: AdminSettings): AdminSettings {
    const normalized: AdminSettings = {
      ...nextSettings,
      profile: {
        ...nextSettings.profile,
        initials: getInitials(nextSettings.profile.name),
      },
    };
    adminDemoStore.setState((state) => ({
      ...state,
      settings: normalized,
    }));
    adminAuthService.updateSessionProfile(normalized.profile.name, normalized.profile.email);
    return normalized;
  },

  resetAllDemoData() {
    return adminDemoStore.reset();
  },
};


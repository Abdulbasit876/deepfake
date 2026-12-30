export type PlanId = 'FREE' | 'PRO';

export type AccountStatus = 'Active' | 'Suspended';

export type SubscriptionStatus = 'Active' | 'Expired' | 'Cancelled' | 'Pending';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export type PlanStatus = 'Active' | 'Inactive';

export type DetectionModality = 'image' | 'video' | 'audio' | 'document';

export interface PlanPermissions {
  imageDetection: boolean;
  videoDetection: boolean;
  audioDetection: boolean;
  documentDetection: boolean;
  detailedReports: boolean;
}

export interface PlanConfig {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice?: number;
  currency: string;
  monthlyDetectionQuota: number;
  maxFileSizeMB: number;
  historyRetentionDays: number;
  status: PlanStatus;
  permissions: PlanPermissions;
  updatedAt: string;
}

export interface UserActivity {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  registeredAt: string; // ISO date string YYYY-MM-DD
  planId: PlanId;
  subscriptionStatus: SubscriptionStatus;
  accountStatus: AccountStatus;
  totalDetections: number;
  monthlyDetections: number;
  modalityBreakdown: Record<DetectionModality, number>;
  recentActivities: UserActivity[];
}

export interface SubscriptionRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: PlanId;
  startDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  paymentStatus: PaymentStatus;
  status: SubscriptionStatus;
  billingCycle: 'Monthly' | 'Yearly' | 'Free';
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  transactionCode: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: PlanId;
  amount: number;
  currency: string;
  method: 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'Digital Wallet';
  date: string; // YYYY-MM-DD
  status: PaymentStatus;
  notes?: string;
}

export interface MonthlyMetricPoint {
  month: string;
  registrations: number;
  revenue: number;
  detections: number;
  freeUsage: number;
  proUsage: number;
}

export interface AdminProfile {
  name: string;
  email: string;
  role: string;
  initials: string;
}

export interface AdminNotificationPrefs {
  newUserSignup: boolean;
  paymentFailureAlert: boolean;
  quotaThresholdWarning: boolean;
  weeklySummaryReport: boolean;
}

export interface AdminInterfacePrefs {
  showDemoBanner: boolean;
  compactTables: boolean;
  defaultPageSize: number;
}

export interface AdminSettings {
  profile: AdminProfile;
  platform: {
    name: string;
    supportEmail: string;
    defaultCurrency: string;
    environmentLabel: string;
  };
  notifications: AdminNotificationPrefs;
  interface: AdminInterfacePrefs;
}

export interface DemoAuthSession {
  email: string;
  name: string;
  role: string;
  initials: string;
  rememberMe: boolean;
  loggedInAt: string;
}

export interface AdminDemoState {
  users: AdminUser[];
  plans: PlanConfig[];
  subscriptions: SubscriptionRecord[];
  payments: PaymentTransaction[];
  monthlyMetrics: MonthlyMetricPoint[];
  settings: AdminSettings;
  recentSubscriptionEvents: {
    id: string;
    userName: string;
    event: string;
    planId: PlanId;
    timestamp: string;
  }[];
}


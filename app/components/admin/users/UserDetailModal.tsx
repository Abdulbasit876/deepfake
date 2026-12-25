'use client';

import React from 'react';
import { Calendar, CreditCard, Activity, ShieldAlert, CheckCircle2 } from 'lucide-react';
import {
  ACCOUNT_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  SUBSCRIPTION_STATUS_STYLES,
  formatCurrency,
  formatShortDate,
} from '@/lib/admin/constants';
import {
  AdminUser,
  PaymentTransaction,
  PlanConfig,
  PlanId,
  SubscriptionRecord,
} from '@/lib/admin/types';
import { Modal } from '../shared/Modal';
import { StatusBadge } from '../shared/StatusBadge';

interface UserDetailModalProps {
  user: AdminUser | null;
  subscription?: SubscriptionRecord;
  payments: PaymentTransaction[];
  plan?: PlanConfig;
  onClose: () => void;
  onAssignPlan: (user: AdminUser, planId: PlanId) => void;
  onToggleSuspend: (user: AdminUser) => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
  subscription,
  payments,
  plan,
  onClose,
  onAssignPlan,
  onToggleSuspend,
}) => {
  if (!user) return null;

  const quota = plan?.monthlyDetectionQuota ?? (user.planId === 'FREE' ? 10 : 250);
  const pct = quota > 0 ? Math.min(100, Math.round((user.monthlyDetections / quota) * 100)) : 0;

  return (
    <Modal
      open={Boolean(user)}
      onClose={onClose}
      title={user.name}
      subtitle={user.email}
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={() => onAssignPlan(user, user.planId === 'FREE' ? 'PRO' : 'FREE')}
            className="px-4 py-2 rounded-full text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors"
          >
            Switch to {user.planId === 'FREE' ? 'PRO' : 'FREE'} (Demo)
          </button>
          <button
            type="button"
            onClick={() => onToggleSuspend(user)}
            className={`px-4 py-2 rounded-full text-xs font-bold text-white transition-colors ${
              user.accountStatus === 'Active'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {user.accountStatus === 'Active' ? 'Suspend Account' : 'Reactivate Account'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
          >
            Close
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Profile Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#3b82f6] to-[#4f46e5] text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
              {user.initials}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">{user.name}</div>
              <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5" />
                Registered {formatShortDate(user.registeredAt)}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge className={PLAN_BADGE_STYLES[user.planId]}>{user.planId}</StatusBadge>
            <StatusBadge className={SUBSCRIPTION_STATUS_STYLES[user.subscriptionStatus]}>
              {user.subscriptionStatus}
            </StatusBadge>
            <StatusBadge className={ACCOUNT_STATUS_STYLES[user.accountStatus]}>
              {user.accountStatus === 'Active' ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <ShieldAlert className="w-3 h-3" />
              )}
              {user.accountStatus}
            </StatusBadge>
          </div>
        </div>

        {/* Subscription & Usage Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" /> Current Subscription
            </h4>
            <div className="text-sm font-bold text-slate-900">
              {user.planId} Plan ({subscription?.billingCycle ?? 'Free'})
            </div>
            <div className="text-xs text-slate-500 space-y-0.5">
              <div>Start: {subscription ? formatShortDate(subscription.startDate) : '—'}</div>
              <div>Expiry: {subscription ? formatShortDate(subscription.expiryDate) : '—'}</div>
              <div>Payment: {subscription?.paymentStatus ?? '—'}</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-indigo-600" /> Detection Usage
            </h4>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-900">
                {user.monthlyDetections} / {quota} this month
              </span>
              <span className={`text-xs font-bold ${pct >= 90 ? 'text-rose-600' : pct >= 70 ? 'text-amber-600' : 'text-indigo-600'}`}>
                {pct}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500">
              Total lifetime detections: <strong>{user.totalDetections}</strong>
            </div>
          </div>
        </div>

        {/* Modality Breakdown */}
        <div className="grid grid-cols-4 gap-2.5 text-center">
          {[
            { label: 'Images', value: user.modalityBreakdown.image },
            { label: 'Videos', value: user.modalityBreakdown.video },
            { label: 'Audio', value: user.modalityBreakdown.audio },
            { label: 'Docs', value: user.modalityBreakdown.document },
          ].map((m) => (
            <div key={m.label} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60">
              <div className="text-base font-extrabold text-slate-900">{m.value}</div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Activities */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            Recent Activities (Demo)
          </h4>
          <div className="space-y-2">
            {user.recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-800">{act.action}</span>
                  <span className="text-slate-400 mx-1.5">•</span>
                  <span className="text-slate-500">{act.detail}</span>
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">{act.timestamp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment History */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            Payment History (Demo)
          </h4>
          {payments.length === 0 ? (
            <p className="text-xs text-slate-400 p-3 rounded-xl bg-slate-50 border border-slate-100">
              No payment records associated with this demo account.
            </p>
          ) : (
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3.5">TXN ID</th>
                    <th className="py-2.5 px-3.5">Date</th>
                    <th className="py-2.5 px-3.5">Amount</th>
                    <th className="py-2.5 px-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-slate-700">
                        {p.transactionCode}
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-500">{formatShortDate(p.date)}</td>
                      <td className="py-2.5 px-3.5 font-bold text-slate-800">
                        {formatCurrency(p.amount, p.currency)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right">
                        <StatusBadge className={PAYMENT_STATUS_STYLES[p.status]}>
                          {p.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};


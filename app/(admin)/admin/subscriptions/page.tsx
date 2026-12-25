'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  CalendarPlus,
  XCircle,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Crown,
} from 'lucide-react';
import {
  PAYMENT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  SUBSCRIPTION_STATUS_STYLES,
  formatShortDate,
} from '@/lib/admin/constants';
import { subscriptionService } from '@/lib/admin/services';
import { PlanId, SubscriptionRecord, SubscriptionStatus } from '@/lib/admin/types';
import { useAdminState } from '@/lib/admin/useAdminState';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { StatCard } from '@/components/admin/shared/StatCard';
import { StatusBadge } from '@/components/admin/shared/StatusBadge';
import { Modal } from '@/components/admin/shared/Modal';
import { ConfirmModal } from '@/components/admin/shared/ConfirmModal';
import { Toast } from '@/components/admin/shared/Toast';

export default function AdminSubscriptionsPage() {
  const { state, hydrated } = useAdminState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubscriptionStatus>('ALL');
  const [planFilter, setPlanFilter] = useState<'ALL' | PlanId>('ALL');

  const [detailId, setDetailId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<SubscriptionRecord | null>(null);
  const [extendTarget, setExtendTarget] = useState<SubscriptionRecord | null>(null);
  const [extendDays, setExtendDays] = useState(30);
  const [toast, setToast] = useState<string | null>(null);

  const compact = state.settings.interface.compactTables;

  const counts = useMemo(() => {
    const subs = state.subscriptions;
    return {
      active: subs.filter((s) => s.status === 'Active').length,
      expired: subs.filter((s) => s.status === 'Expired').length,
      cancelled: subs.filter((s) => s.status === 'Cancelled').length,
      pending: subs.filter((s) => s.status === 'Pending').length,
      free: subs.filter((s) => s.planId === 'FREE').length,
      pro: subs.filter((s) => s.planId === 'PRO').length,
    };
  }, [state.subscriptions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.subscriptions.filter((sub) => {
      const matchQuery =
        !q ||
        sub.userName.toLowerCase().includes(q) ||
        sub.userEmail.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'ALL' || sub.status === statusFilter;
      const matchPlan = planFilter === 'ALL' || sub.planId === planFilter;
      return matchQuery && matchStatus && matchPlan;
    });
  }, [state.subscriptions, search, statusFilter, planFilter]);

  const detailSub = detailId
    ? state.subscriptions.find((s) => s.id === detailId) ?? null
    : null;

  const handleAssignPlan = (sub: SubscriptionRecord, planId: PlanId) => {
    subscriptionService.assignPlan(sub.id, planId);
    setToast(`${sub.userName} moved to ${planId} plan (demo).`);
  };

  const handleStatusChange = (sub: SubscriptionRecord, status: SubscriptionStatus) => {
    subscriptionService.updateStatus(sub.id, status);
    setToast(`${sub.userName} subscription marked ${status} (demo).`);
  };

  const handleExtend = () => {
    if (!extendTarget) return;
    subscriptionService.extendExpiry(extendTarget.id, extendDays);
    setToast(`Extended ${extendTarget.userName}'s expiry by ${extendDays} days (demo).`);
    setExtendTarget(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Subscription Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track Free and Pro subscriptions, extend expiry dates, or change statuses in demo mode.
        </p>
      </div>

      <DemoBanner visible={hydrated && state.settings.interface.showDemoBanner} />

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <StatCard title="Active" value={counts.active} icon={CheckCircle2} iconClassName="bg-emerald-50 text-emerald-600" />
        <StatCard title="Expired" value={counts.expired} icon={AlertTriangle} iconClassName="bg-orange-50 text-orange-600" />
        <StatCard title="Cancelled" value={counts.cancelled} icon={XCircle} iconClassName="bg-rose-50 text-rose-600" />
        <StatCard title="Pending" value={counts.pending} icon={Clock} iconClassName="bg-amber-50 text-amber-600" />
        <StatCard title="Free Users" value={counts.free} icon={Users} iconClassName="bg-slate-100 text-slate-600" />
        <StatCard title="Pro Users" value={counts.pro} icon={Crown} iconClassName="bg-indigo-50 text-indigo-600" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-subtle flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscriber name or email..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as 'ALL' | PlanId)}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl"
            aria-label="Filter by plan"
          >
            <option value="ALL">All Plans</option>
            <option value="FREE">Free</option>
            <option value="PRO">Pro</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | SubscriptionStatus)}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl"
            aria-label="Filter by subscription status"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Expired">Expired</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">User</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Start Date</th>
                <th className="py-3.5 px-4">Expiry Date</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No subscriptions match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-5 font-bold text-slate-800 whitespace-nowrap`}>
                      {sub.userName}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-500 whitespace-nowrap`}>
                      {sub.userEmail}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={PLAN_BADGE_STYLES[sub.planId]}>
                        {sub.planId}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-500 whitespace-nowrap`}>
                      {formatShortDate(sub.startDate)}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-600 font-medium whitespace-nowrap`}>
                      {formatShortDate(sub.expiryDate)}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={PAYMENT_STATUS_STYLES[sub.paymentStatus]}>
                        {sub.paymentStatus}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={SUBSCRIPTION_STATUS_STYLES[sub.status]}>
                        {sub.status}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-5 text-right`}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailId(sub.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setExtendDays(30);
                            setExtendTarget(sub);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50"
                          title="Extend Expiry"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </button>
                        {sub.status !== 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(sub)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                            title="Cancel Subscription"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      <Modal
        open={Boolean(detailSub)}
        onClose={() => setDetailId(null)}
        title={detailSub ? `Subscription — ${detailSub.userName}` : ''}
        subtitle={detailSub?.userEmail}
        footer={
          <button
            type="button"
            onClick={() => setDetailId(null)}
            className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
          >
            Close
          </button>
        }
      >
        {detailSub && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Plan</div>
                <div className="font-bold text-slate-900 mt-1">{detailSub.planId} ({detailSub.billingCycle})</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Status</div>
                <div className="mt-1">
                  <StatusBadge className={SUBSCRIPTION_STATUS_STYLES[detailSub.status]}>
                    {detailSub.status}
                  </StatusBadge>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Start Date</div>
                <div className="font-bold text-slate-800 mt-1">{formatShortDate(detailSub.startDate)}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Expiry Date</div>
                <div className="font-bold text-slate-800 mt-1">{formatShortDate(detailSub.expiryDate)}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Assign Plan (Demo)
                </label>
                <select
                  value={detailSub.planId}
                  onChange={(e) => handleAssignPlan(detailSub, e.target.value as PlanId)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="FREE">FREE</option>
                  <option value="PRO">PRO</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Change Status (Demo)
                </label>
                <select
                  value={detailSub.status}
                  onChange={(e) =>
                    handleStatusChange(detailSub, e.target.value as SubscriptionStatus)
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Expired">Expired</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Extend Expiry Modal */}
      <Modal
        open={Boolean(extendTarget)}
        onClose={() => setExtendTarget(null)}
        title="Extend Expiry Date (Demo)"
        subtitle={extendTarget ? `For ${extendTarget.userName} (${extendTarget.planId})` : ''}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setExtendTarget(null)}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExtend}
              className="px-5 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed]"
            >
              Extend by {extendDays} Days
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Current expiry: <strong>{extendTarget ? formatShortDate(extendTarget.expiryDate) : '—'}</strong>
          </p>
          <div className="flex gap-2">
            {[30, 90, 365].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setExtendDays(d)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  extendDays === d
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                +{d} days
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Cancel Confirm Modal */}
      <ConfirmModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (!cancelTarget) return;
          handleStatusChange(cancelTarget, 'Cancelled');
        }}
        variant="danger"
        title="Cancel Demo Subscription?"
        description={`This will mark ${cancelTarget?.userName}'s ${cancelTarget?.planId} subscription as Cancelled in local demo state.`}
        confirmLabel="Cancel Subscription"
      />

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}


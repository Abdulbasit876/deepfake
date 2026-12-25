'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ShieldAlert,
  CheckCircle2,
  Users as UsersIcon,
} from 'lucide-react';
import {
  ACCOUNT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  SUBSCRIPTION_STATUS_STYLES,
  formatShortDate,
} from '@/lib/admin/constants';
import { userService } from '@/lib/admin/services';
import { AccountStatus, AdminUser, PlanId } from '@/lib/admin/types';
import { useAdminState } from '@/lib/admin/useAdminState';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { StatusBadge } from '@/components/admin/shared/StatusBadge';
import { ConfirmModal } from '@/components/admin/shared/ConfirmModal';
import { Toast } from '@/components/admin/shared/Toast';
import { UserDetailModal } from '@/components/admin/users/UserDetailModal';

type SortKey = 'name' | 'registeredAt' | 'totalDetections' | 'planId';

export default function AdminUsersPage() {
  const { state, hydrated } = useAdminState();

  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'ALL' | PlanId>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AccountStatus>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('registeredAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'suspend' | 'reactivate' | 'plan';
    user: AdminUser;
    targetPlan?: PlanId;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const pageSize = state.settings.interface.defaultPageSize || 8;
  const compact = state.settings.interface.compactTables;

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.users.filter((u) => {
      const matchQuery =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchPlan = planFilter === 'ALL' || u.planId === planFilter;
      const matchStatus = statusFilter === 'ALL' || u.accountStatus === statusFilter;
      return matchQuery && matchPlan && matchStatus;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'totalDetections') {
        cmp = a.totalDetections - b.totalDetections;
      } else {
        cmp = a[sortKey].localeCompare(b[sortKey]);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [state.users, search, planFilter, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedUser = selectedUserId
    ? state.users.find((u) => u.id === selectedUserId) ?? null
    : null;

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const executeConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'suspend') {
      userService.updateAccountStatus(confirmAction.user.id, 'Suspended');
      setToast(`${confirmAction.user.name} suspended in demo state.`);
    } else if (confirmAction.type === 'reactivate') {
      userService.updateAccountStatus(confirmAction.user.id, 'Active');
      setToast(`${confirmAction.user.name} reactivated in demo state.`);
    } else if (confirmAction.type === 'plan' && confirmAction.targetPlan) {
      userService.assignPlan(confirmAction.user.id, confirmAction.targetPlan);
      setToast(`${confirmAction.user.name} assigned to ${confirmAction.targetPlan} plan (demo).`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Users Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Inspect user profiles, filter by plan or status, and test demo account actions.
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-subtle">
          <UsersIcon className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">
            Total Registered: {state.users.length}
          </span>
        </div>
      </div>

      <DemoBanner visible={hydrated && state.settings.interface.showDemoBanner} />

      {/* Search & Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-subtle flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by user name or email..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={planFilter}
            onChange={(e) => {
              setPlanFilter(e.target.value as 'ALL' | PlanId);
              setPage(1);
            }}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label="Filter by plan"
          >
            <option value="ALL">All Plans</option>
            <option value="FREE">Free Plan</option>
            <option value="PRO">Pro Plan</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | AccountStatus);
              setPage(1);
            }}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label="Filter by account status"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label="Sort users"
          >
            <option value="registeredAt">Sort: Registered Date</option>
            <option value="name">Sort: Name</option>
            <option value="totalDetections">Sort: Detections</option>
            <option value="planId">Sort: Plan</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600"
                  >
                    User <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('registeredAt')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600"
                  >
                    Registered <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Subscription</th>
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('totalDetections')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600"
                  >
                    Detections <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Account</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {pageUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No demo users match the current search or filters.
                  </td>
                </tr>
              ) : (
                pageUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-indigo-50/30 transition-colors"
                  >
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-5`}>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#3b82f6] to-[#4f46e5] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                          {user.initials}
                        </div>
                        <span className="font-bold text-slate-800 whitespace-nowrap">
                          {user.name}
                        </span>
                      </div>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-slate-500 text-xs whitespace-nowrap`}>
                      {user.email}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-slate-500 text-xs whitespace-nowrap`}>
                      {formatShortDate(user.registeredAt)}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={PLAN_BADGE_STYLES[user.planId]}>
                        {user.planId}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={SUBSCRIPTION_STATUS_STYLES[user.subscriptionStatus]}>
                        {user.subscriptionStatus}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 font-bold text-slate-700`}>
                      {user.totalDetections}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={ACCOUNT_STATUS_STYLES[user.accountStatus]}>
                        {user.accountStatus === 'Active' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <ShieldAlert className="w-3 h-3" />
                        )}
                        {user.accountStatus}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-5 text-right`}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedUserId(user.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: 'plan',
                              user,
                              targetPlan: user.planId === 'FREE' ? 'PRO' : 'FREE',
                            })
                          }
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 transition-colors whitespace-nowrap"
                        >
                          → {user.planId === 'FREE' ? 'PRO' : 'FREE'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: user.accountStatus === 'Active' ? 'suspend' : 'reactivate',
                              user,
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap ${
                            user.accountStatus === 'Active'
                              ? 'text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80'
                              : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200/80'
                          }`}
                        >
                          {user.accountStatus === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="py-3.5 px-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Showing {filteredUsers.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredUsers.length)} of {filteredUsers.length} users
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 font-bold text-slate-700">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      <UserDetailModal
        user={selectedUser}
        subscription={
          selectedUser
            ? state.subscriptions.find((s) => s.userId === selectedUser.id)
            : undefined
        }
        payments={
          selectedUser
            ? state.payments.filter((p) => p.userId === selectedUser.id)
            : []
        }
        plan={
          selectedUser
            ? state.plans.find((p) => p.id === selectedUser.planId)
            : undefined
        }
        onClose={() => setSelectedUserId(null)}
        onAssignPlan={(user, targetPlan) =>
          setConfirmAction({ type: 'plan', user, targetPlan })
        }
        onToggleSuspend={(user) =>
          setConfirmAction({
            type: user.accountStatus === 'Active' ? 'suspend' : 'reactivate',
            user,
          })
        }
      />

      {/* Confirm Modal */}
      <ConfirmModal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirm}
        variant={confirmAction?.type === 'suspend' ? 'danger' : 'primary'}
        title={
          confirmAction?.type === 'suspend'
            ? 'Suspend Demo Account?'
            : confirmAction?.type === 'reactivate'
            ? 'Reactivate Demo Account?'
            : `Assign ${confirmAction?.targetPlan} Plan?`
        }
        description={
          confirmAction?.type === 'suspend'
            ? `This will mark ${confirmAction.user.name} as Suspended in your local demo store.`
            : confirmAction?.type === 'reactivate'
            ? `This will restore ${confirmAction?.user.name} to Active status in your local demo store.`
            : `Switch ${confirmAction?.user.name} from ${confirmAction?.user.planId} to ${confirmAction?.targetPlan} in demo mode.`
        }
        confirmLabel={
          confirmAction?.type === 'suspend'
            ? 'Suspend'
            : confirmAction?.type === 'reactivate'
            ? 'Reactivate'
            : 'Update Plan'
        }
      />

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}


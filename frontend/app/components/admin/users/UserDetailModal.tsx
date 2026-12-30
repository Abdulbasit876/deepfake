'use client';

import React from 'react';
import { Calendar, Activity, ShieldAlert, CheckCircle2 } from 'lucide-react';
import {
  ACCOUNT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  formatShortDate,
} from '@/lib/admin/constants';
import { AdminUser, PlanConfig, PlanId } from '@/lib/admin/types';
import { Modal } from '../shared/Modal';
import { StatusBadge } from '../shared/StatusBadge';

interface UserDetailModalProps {
  user: AdminUser | null;
  plan?: PlanConfig;
  onClose: () => void;
  onAssignPlan: (user: AdminUser, planId: PlanId) => void;
  onToggleSuspend: (user: AdminUser) => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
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
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={() => onAssignPlan(user, user.planId === 'FREE' ? 'PRO' : 'FREE')}
            className="px-4 py-2 rounded-full text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors"
          >
            Switch to {user.planId === 'FREE' ? 'PRO' : 'FREE'}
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
            {user.accountStatus === 'Active' ? 'Block Account' : 'Activate Account'}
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
      <div className="space-y-5">
        {/* Profile Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#3b82f6] to-[#4f46e5] text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
              {user.initials}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">{user.name}</div>
              <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5" />
                Joined {formatShortDate(user.registeredAt)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge className={PLAN_BADGE_STYLES[user.planId]}>{user.planId}</StatusBadge>
            <StatusBadge className={ACCOUNT_STATUS_STYLES[user.accountStatus]}>
              {user.accountStatus === 'Active' ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <ShieldAlert className="w-3 h-3" />
              )}
              {user.accountStatus === 'Active' ? 'Active' : 'Blocked'}
            </StatusBadge>
          </div>
        </div>

        {/* Monthly Usage */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2.5">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-600" /> Monthly Detection Usage
          </h4>
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-bold text-slate-900">
              {user.monthlyDetections} / {quota} scans this month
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
        </div>

        {/* Format Breakdown */}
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
      </div>
    </Modal>
  );
};

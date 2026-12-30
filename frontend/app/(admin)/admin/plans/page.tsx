'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Pencil,
  HardDrive,
  Gauge,
  History,
} from 'lucide-react';
import {
  formatCurrency,
  formatShortDate,
} from '@/lib/admin/constants';
import { planService } from '@/lib/admin/services';
import { PlanConfig } from '@/lib/admin/types';
import { useAdminState } from '@/lib/admin/useAdminState';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { Toast } from '@/components/admin/shared/Toast';
import { PlanEditModal } from '@/components/admin/plans/PlanEditModal';

export default function AdminPlansPage() {
  const { state, hydrated } = useAdminState();
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleSave = (updated: Omit<PlanConfig, 'updatedAt'>) => {
    planService.updatePlan(updated);
    setToast(`${updated.id} plan updated successfully.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Plans &amp; Pricing
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Set monthly price, scan limits, max file size, and allowed features for FREE and PRO plans.
        </p>
      </div>

      <DemoBanner
        visible={hydrated}
        message="Plan edits save locally in your browser until the backend plans API is connected."
      />

      {/* ONLY TWO PLAN CARDS: FREE & PRO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {state.plans.map((plan) => {
          const isPro = plan.id === 'PRO';
          const userCount = state.users.filter((u) => u.planId === plan.id).length;

          const permissionItems = [
            { label: 'Image Detection', enabled: plan.permissions.imageDetection },
            { label: 'Video Detection', enabled: plan.permissions.videoDetection },
            { label: 'Audio Detection', enabled: plan.permissions.audioDetection },
            { label: 'Document Detection (PDF/Word)', enabled: plan.permissions.documentDetection },
            { label: 'Detailed Report Exports', enabled: plan.permissions.detailedReports },
          ];

          return (
            <div
              key={plan.id}
              className={`bg-white rounded-3xl p-7 flex flex-col justify-between transition-all ${
                isPro
                  ? 'border-2 border-indigo-500 shadow-card'
                  : 'border border-slate-200/80 shadow-subtle'
              }`}
            >
              <div>
                {/* Top Badge */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      isPro
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {plan.id}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {userCount} users
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="text-2xl font-extrabold text-slate-900">{plan.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{plan.tagline}</p>

                {/* Monthly Price */}
                <div className="mt-5 pb-5 border-b border-slate-100 flex items-baseline gap-1.5">
                  <span
                    className={`text-4xl font-extrabold ${
                      isPro
                        ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] to-[#7c3aed]'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(plan.monthlyPrice, plan.currency)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">/ month</span>
                </div>

                {/* Quotas */}
                <div className="grid grid-cols-3 gap-2.5 my-5">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
                    <Gauge className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                    <div className="text-sm font-extrabold text-slate-900">
                      {plan.monthlyDetectionQuota}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase">
                      Scans / Mo
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
                    <HardDrive className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                    <div className="text-sm font-extrabold text-slate-900">
                      {plan.maxFileSizeMB} MB
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase">
                      Max Size
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
                    <History className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                    <div className="text-sm font-extrabold text-slate-900">
                      {plan.historyRetentionDays}d
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase">
                      Retention
                    </div>
                  </div>
                </div>

                {/* Permissions */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Allowed Features
                  </div>
                  {permissionItems.map((perm) => (
                    <div key={perm.label} className="flex items-center justify-between text-xs sm:text-sm">
                      <span className={perm.enabled ? 'text-slate-700 font-medium' : 'text-slate-400 line-through'}>
                        {perm.label}
                      </span>
                      {perm.enabled ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-slate-300 flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Action */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setEditingPlan(plan)}
                  className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    isPro
                      ? 'text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/20 hover:opacity-95'
                      : 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200'
                  }`}
                >
                  <Pencil className="w-4 h-4" /> Edit {plan.id} Plan
                </button>
                <p className="text-[11px] text-slate-400 text-center">
                  Last updated: {formatShortDate(plan.updatedAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <PlanEditModal
        plan={editingPlan}
        onClose={() => setEditingPlan(null)}
        onSave={handleSave}
      />

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}

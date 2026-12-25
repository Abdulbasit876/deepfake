'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ScanSearch,
  Users,
  Crown,
  Image as ImageIcon,
  Video as VideoIcon,
  Mic,
  FileText,
  ArrowRight,
  AlertTriangle,
  Pencil,
} from 'lucide-react';
import { PLAN_BADGE_STYLES } from '@/lib/admin/constants';
import { planService, usageService } from '@/lib/admin/services';
import { PlanConfig } from '@/lib/admin/types';
import { useAdminState } from '@/lib/admin/useAdminState';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { StatCard } from '@/components/admin/shared/StatCard';
import { StatusBadge } from '@/components/admin/shared/StatusBadge';
import { Toast } from '@/components/admin/shared/Toast';
import { PlanEditModal } from '@/components/admin/plans/PlanEditModal';

export default function AdminUsagePage() {
  const { state, hydrated } = useAdminState();
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const summary = usageService.getSummaryFromState(state);
  const maxModality = Math.max(
    1,
    summary.modalities.image,
    summary.modalities.video,
    summary.modalities.audio,
    summary.modalities.document
  );
  const maxMonthly = Math.max(1, ...summary.monthlyMetrics.map((m) => m.freeUsage + m.proUsage));

  const modalityRows = [
    { label: 'Image Detections', value: summary.modalities.image, icon: ImageIcon, bar: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50 text-blue-600' },
    { label: 'Video Detections', value: summary.modalities.video, icon: VideoIcon, bar: 'from-indigo-500 to-purple-600', bg: 'bg-indigo-50 text-indigo-600' },
    { label: 'Audio Detections', value: summary.modalities.audio, icon: Mic, bar: 'from-purple-500 to-pink-600', bg: 'bg-purple-50 text-purple-600' },
    { label: 'Document Detections', value: summary.modalities.document, icon: FileText, bar: 'from-rose-500 to-indigo-600', bg: 'bg-rose-50 text-rose-600' },
  ];

  const handleSavePlan = (updated: Omit<PlanConfig, 'updatedAt'>) => {
    planService.updatePlan(updated);
    setToast(`${updated.id} monthly quota updated to ${updated.monthlyDetectionQuota} (demo).`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Usage &amp; Limits Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor detection volume by plan and media format, and adjust demo plan quotas.
          </p>
        </div>

        <Link
          href="/admin/plans"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50 shadow-subtle transition-all"
        >
          Go to Plans &amp; Pricing <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DemoBanner visible={hydrated && state.settings.interface.showDemoBanner} />

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Detections"
          value={summary.totalDetections.toLocaleString()}
          subtitle="All-time demo requests"
          icon={ScanSearch}
          iconClassName="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Monthly Detections"
          value={summary.monthlyDetections.toLocaleString()}
          subtitle="Current month (Demo)"
          icon={Activity}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Free Plan Usage"
          value={summary.freeMonthlyUsage.toLocaleString()}
          subtitle={`Quota: ${summary.freeQuota} scans / user`}
          icon={Users}
          iconClassName="bg-slate-100 text-slate-600"
        />
        <StatCard
          title="Pro Plan Usage"
          value={summary.proMonthlyUsage.toLocaleString()}
          subtitle={`Quota: ${summary.proQuota} scans / user`}
          icon={Crown}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Modality Breakdown */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">Detections by Media Type</h3>
            <p className="text-xs text-slate-400 mt-0.5">Cumulative demo breakdown</p>
          </div>
          <div className="space-y-4">
            {modalityRows.map((item) => {
              const pct = Math.round((item.value / maxModality) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className={`w-7 h-7 rounded-lg ${item.bg} flex items-center justify-center`}>
                        <item.icon className="w-3.5 h-3.5" />
                      </span>
                      {item.label}
                    </span>
                    <span className="text-slate-900">{item.value.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Free vs Pro Usage Bars */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">Monthly Usage: Free vs Pro</h3>
                <p className="text-xs text-slate-400 mt-0.5">Demo usage trend</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Free
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Pro
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between gap-3 h-48 pt-6 px-1">
            {summary.monthlyMetrics.map((m) => {
              const total = m.freeUsage + m.proUsage;
              const totalPct = Math.max(12, Math.round((total / maxMonthly) * 100));
              const freeShare = total > 0 ? (m.freeUsage / total) * 100 : 0;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-bold text-slate-500">{total}</span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-xl overflow-hidden flex flex-col"
                      style={{ height: `${totalPct}%` }}
                    >
                      <div className="w-full bg-slate-300" style={{ height: `${freeShare}%` }} />
                      <div className="w-full flex-1 bg-gradient-to-t from-[#4f46e5] to-[#7c3aed]" />
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Plan Quota Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-subtle flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge className={PLAN_BADGE_STYLES[plan.id]}>{plan.id}</StatusBadge>
                <span className="text-sm font-bold text-slate-900">{plan.name} Quota</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {plan.monthlyDetectionQuota} scans / month • {plan.maxFileSizeMB} MB max file size
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingPlan(plan)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex-shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Quota
            </button>
          </div>
        ))}
      </div>

      {/* Individual User Monthly Usage Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">User Monthly Usage Progress</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Users at or above 70% of their current demo plan quota are highlighted.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5" />
            {summary.approachingLimits.length} approaching limit
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">User</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Used / Quota</th>
                <th className="py-3.5 px-4 w-56">Progress</th>
                <th className="py-3.5 px-6 text-right">Total All-Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {[...state.users]
                .map((u) => {
                  const quota =
                    u.planId === 'FREE' ? summary.freeQuota : summary.proQuota;
                  const pct = quota > 0 ? Math.min(100, Math.round((u.monthlyDetections / quota) * 100)) : 0;
                  return { user: u, quota, pct };
                })
                .sort((a, b) => b.pct - a.pct)
                .map(({ user, quota, pct }) => (
                  <tr key={user.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="font-bold text-slate-800">{user.name}</div>
                      <div className="text-[11px] text-slate-400">{user.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge className={PLAN_BADGE_STYLES[user.planId]}>
                        {user.planId}
                      </StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                      {user.monthlyDetections} / {quota}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden min-w-[90px]">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 90
                                ? 'bg-rose-500'
                                : pct >= 70
                                ? 'bg-amber-500'
                                : 'bg-indigo-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span
                          className={`text-xs font-bold w-9 text-right ${
                            pct >= 90
                              ? 'text-rose-600'
                              : pct >= 70
                              ? 'text-amber-600'
                              : 'text-slate-600'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 text-right font-bold text-slate-800">
                      {user.totalDetections}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <PlanEditModal
        plan={editingPlan}
        onClose={() => setEditingPlan(null)}
        onSave={handleSavePlan}
      />

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}


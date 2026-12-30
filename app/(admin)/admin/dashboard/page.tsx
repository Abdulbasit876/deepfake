'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  Crown,
  Activity,
  ArrowRight,
  Layers,
  Settings,
} from 'lucide-react';
import {
  ACCOUNT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  formatShortDate,
} from '@/lib/admin/constants';
import { useAdminState } from '@/lib/admin/useAdminState';
import { StatCard } from '@/components/admin/shared/StatCard';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { StatusBadge } from '@/components/admin/shared/StatusBadge';
import {
  PlanDistributionDonut,
  RegistrationsAreaChart,
} from '@/components/admin/dashboard/AnalyticsCharts';

export default function AdminDashboardPage() {
  const { state, hydrated } = useAdminState();

  const freeUsers = state.users.filter((u) => u.planId === 'FREE').length;
  const proUsers = state.users.filter((u) => u.planId === 'PRO').length;
  const monthlyDetections = state.users.reduce((sum, u) => sum + u.monthlyDetections, 0);

  const recentUsers = [...state.users]
    .sort((a, b) => (a.registeredAt < b.registeredAt ? 1 : -1))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Overview
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Registered users, Free vs Pro distribution, and monthly detection usage.
          </p>
        </div>

        <Link
          href="/admin/plans"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all"
        >
          Manage Plans <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DemoBanner
        visible={hydrated}
        message="User counts and usage metrics shown here are frontend demo data until the user-list backend API is connected."
      />

      {/* 4 Essential Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={state.users.length}
          subtitle="Registered accounts"
          icon={Users}
          iconClassName="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Free Users"
          value={freeUsers}
          subtitle="On FREE plan"
          icon={UserCheck}
          iconClassName="bg-slate-100 text-slate-600"
        />
        <StatCard
          title="Pro (Paid) Users"
          value={proUsers}
          subtitle="On PRO plan"
          icon={Crown}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Monthly Scans"
          value={monthlyDetections.toLocaleString()}
          subtitle="Current month usage"
          icon={Activity}
          iconClassName="bg-purple-50 text-purple-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Free vs Pro Users</h3>
            <p className="text-xs text-slate-400 mt-0.5 mb-2">Current plan split</p>
          </div>
          <PlanDistributionDonut freeCount={freeUsers} proCount={proUsers} />
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
          <h3 className="text-base font-bold text-slate-900">User Registrations</h3>
          <p className="text-xs text-slate-400 mt-0.5 mb-3">Monthly signups</p>
          <RegistrationsAreaChart data={state.monthlyMetrics} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Users', desc: 'View accounts, plans & block/unblock', href: '/admin/users', icon: Users },
          { label: 'Plans & Pricing', desc: 'Edit FREE & PRO limits and price', href: '/admin/plans', icon: Layers },
          { label: 'Settings', desc: 'Change admin password', href: '/admin/settings', icon: Settings },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-subtle hover:shadow-card hover:border-indigo-200 transition-all flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                <action.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">{action.label}</div>
                <div className="text-[11px] text-slate-400 truncate">{action.desc}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </Link>
        ))}
      </div>

      {/* Recent Users */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">Recent Users</h3>
          <Link href="/admin/users" className="text-xs font-bold text-indigo-600 hover:underline">
            View All
          </Link>
        </div>
        <div className="space-y-2.5">
          {recentUsers.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#3b82f6] to-[#4f46e5] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {u.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 truncate">{u.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{u.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <StatusBadge className={PLAN_BADGE_STYLES[u.planId]}>{u.planId}</StatusBadge>
                <StatusBadge className={ACCOUNT_STATUS_STYLES[u.accountStatus]}>
                  {u.accountStatus}
                </StatusBadge>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  {formatShortDate(u.registeredAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

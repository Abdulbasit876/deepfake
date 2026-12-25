'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  Crown,
  Repeat,
  DollarSign,
  Clock,
  ScanSearch,
  Activity,
  ArrowRight,
  Layers,
  CreditCard,
  Settings,
} from 'lucide-react';
import {
  PAYMENT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  formatCurrency,
  formatShortDate,
} from '@/lib/admin/constants';
import { useAdminState } from '@/lib/admin/useAdminState';
import { StatCard } from '@/components/admin/shared/StatCard';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { StatusBadge } from '@/components/admin/shared/StatusBadge';
import {
  PlanDistributionDonut,
  RegistrationsAreaChart,
  RevenueBarChart,
} from '@/components/admin/dashboard/AnalyticsCharts';

export default function AdminDashboardPage() {
  const { state, hydrated } = useAdminState();

  const freeUsers = state.users.filter((u) => u.planId === 'FREE').length;
  const proUsers = state.users.filter((u) => u.planId === 'PRO').length;
  const activeSubs = state.subscriptions.filter((s) => s.status === 'Active').length;
  const paidRevenue = state.payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingPayments = state.payments.filter((p) => p.status === 'Pending').length;
  const totalDetections = state.users.reduce((sum, u) => sum + u.totalDetections, 0);
  const monthlyDetections = state.users.reduce((sum, u) => sum + u.monthlyDetections, 0);

  const recentUsers = [...state.users]
    .sort((a, b) => (a.registeredAt < b.registeredAt ? 1 : -1))
    .slice(0, 5);
  const recentPayments = [...state.payments]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);

  const currency = state.settings.platform.defaultCurrency;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Platform Overview
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Snapshot of registered users, Free vs Pro distribution, payments, and detection usage (Demo Data).
          </p>
        </div>

        <Link
          href="/admin/plans"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all"
        >
          Manage Plans <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DemoBanner visible={hydrated && state.settings.interface.showDemoBanner} />

      {/* 8 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered Users"
          value={state.users.length}
          subtitle="Demo dataset"
          icon={Users}
          iconClassName="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Free Plan Users"
          value={freeUsers}
          subtitle="Active on FREE tier"
          icon={UserCheck}
          iconClassName="bg-slate-100 text-slate-600"
        />
        <StatCard
          title="Pro Plan Users"
          value={proUsers}
          subtitle="Assigned to PRO tier"
          icon={Crown}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Active Subscriptions"
          value={activeSubs}
          subtitle={`of ${state.subscriptions.length} total records`}
          icon={Repeat}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Total Revenue (Demo)"
          value={formatCurrency(paidRevenue, currency)}
          subtitle="From Paid mock records"
          icon={DollarSign}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Pending Payments"
          value={pendingPayments}
          subtitle="Awaiting demo review"
          icon={Clock}
          iconClassName="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Total Detection Requests"
          value={totalDetections.toLocaleString()}
          subtitle="Cumulative demo count"
          icon={ScanSearch}
          iconClassName="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Monthly Detection Usage"
          value={monthlyDetections.toLocaleString()}
          subtitle="Current month (Demo)"
          icon={Activity}
          iconClassName="bg-indigo-50 text-indigo-600"
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
          <h3 className="text-base font-bold text-slate-900">User Registrations</h3>
          <p className="text-xs text-slate-400 mt-0.5 mb-3">Monthly signups (Demo)</p>
          <RegistrationsAreaChart data={state.monthlyMetrics} />
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
          <h3 className="text-base font-bold text-slate-900">Monthly Revenue</h3>
          <p className="text-xs text-slate-400 mt-0.5 mb-3">Simulated totals (Demo)</p>
          <RevenueBarChart data={state.monthlyMetrics} currency={currency} />
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Plan Distribution</h3>
            <p className="text-xs text-slate-400 mt-0.5 mb-2">Free vs Pro users (Demo)</p>
          </div>
          <PlanDistributionDonut freeCount={freeUsers} proCount={proUsers} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Review Users', desc: 'Search, filter & assign plans', href: '/admin/users', icon: Users },
          { label: 'Edit Free & Pro', desc: 'Prices, quotas & permissions', href: '/admin/plans', icon: Layers },
          { label: 'View Payments', desc: 'Filter & export CSV', href: '/admin/payments', icon: CreditCard },
          { label: 'Admin Settings', desc: 'Profile & demo preferences', href: '/admin/settings', icon: Settings },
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

      {/* Bottom Tables & Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Users */}
        <div className="xl:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent Registered Users</h3>
            <Link href="/admin/users" className="text-xs font-bold text-indigo-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 hover:bg-slate-50/70 transition-colors"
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
                <div className="text-right flex-shrink-0">
                  <StatusBadge className={PLAN_BADGE_STYLES[u.planId]}>{u.planId}</StatusBadge>
                  <div className="text-[10px] text-slate-400 mt-0.5">{formatShortDate(u.registeredAt)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="xl:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Recent Payments</h3>
            <Link href="/admin/payments" className="text-xs font-bold text-indigo-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentPayments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 truncate">{p.userName}</div>
                  <div className="text-[11px] font-mono text-slate-400">{p.transactionCode}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-extrabold text-slate-900">
                    {formatCurrency(p.amount, p.currency)}
                  </div>
                  <StatusBadge className={`mt-0.5 ${PAYMENT_STATUS_STYLES[p.status]}`}>
                    {p.status}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Subscription Activities */}
        <div className="xl:col-span-3 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Subscription Activity</h3>
            <Link href="/admin/subscriptions" className="text-xs font-bold text-indigo-600 hover:underline">
              All
            </Link>
          </div>
          <div className="space-y-3">
            {state.recentSubscriptionEvents.slice(0, 5).map((ev) => (
              <div key={ev.id} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 truncate">{ev.userName}</span>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">{ev.timestamp}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{ev.event}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


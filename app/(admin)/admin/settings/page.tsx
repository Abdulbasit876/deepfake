'use client';

import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, User, Building2, Bell, Sliders } from 'lucide-react';
import { settingsService } from '@/lib/admin/services';
import { AdminSettings } from '@/lib/admin/types';
import { useAdminState } from '@/lib/admin/useAdminState';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { ConfirmModal } from '@/components/admin/shared/ConfirmModal';
import { Toast } from '@/components/admin/shared/Toast';

export default function AdminSettingsPage() {
  const { state, hydrated } = useAdminState();
  const [form, setForm] = useState<AdminSettings>(state.settings);
  const [resetOpen, setResetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated) {
      setForm(state.settings);
    }
  }, [hydrated, state.settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.profile.name.trim() || !form.profile.email.trim()) {
      setToast('Admin name and email are required.');
      return;
    }
    settingsService.update(form);
    setToast('Admin settings saved to local demo store.');
  };

  const handleResetDemo = () => {
    const fresh = settingsService.resetAllDemoData();
    setForm(fresh.settings);
    setToast('All demo data restored to initial defaults.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Admin Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your demo admin profile, platform metadata, and interface preferences.
        </p>
      </div>

      <DemoBanner visible={hydrated && state.settings.interface.showDemoBanner} />

      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        {/* Profile */}
        <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Admin Profile</h3>
              <p className="text-xs text-slate-400">Displayed in the top header dropdown</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Admin Name</label>
              <input
                type="text"
                value={form.profile.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, name: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Admin Email</label>
              <input
                type="email"
                value={form.profile.email}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, email: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </section>

        {/* Platform Info */}
        <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Platform Information</h3>
              <p className="text-xs text-slate-400">Basic metadata prepared for backend integration</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Platform Name</label>
              <input
                type="text"
                value={form.platform.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    platform: { ...prev.platform, name: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Support Email</label>
              <input
                type="email"
                value={form.platform.supportEmail}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    platform: { ...prev.platform, supportEmail: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Default Currency</label>
              <select
                value={form.platform.defaultCurrency}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    platform: { ...prev.platform, defaultCurrency: e.target.value },
                  }))
                }
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="PKR">PKR (Rs)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Environment</label>
              <input
                type="text"
                readOnly
                value={form.platform.environmentLabel}
                className="w-full px-4 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
              <p className="text-xs text-slate-400">Stored locally until live alert webhooks exist</p>
            </div>
          </div>

          {[
            { key: 'newUserSignup' as const, label: 'New User Registrations', desc: 'Alert when a new user creates an account' },
            { key: 'paymentFailureAlert' as const, label: 'Failed Payment Alerts', desc: 'Flag failed or pending billing records' },
            { key: 'quotaThresholdWarning' as const, label: 'Quota Threshold Warnings', desc: 'Notify when users exceed 70% monthly usage' },
            { key: 'weeklySummaryReport' as const, label: 'Weekly Summary Digest', desc: 'Compile weekly usage and subscription totals' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-slate-800">{item.label}</div>
                <div className="text-[11px] text-slate-500">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={form.notifications[item.key]}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    notifications: { ...prev.notifications, [item.key]: e.target.checked },
                  }))
                }
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>
          ))}
        </section>

        {/* Interface Preferences */}
        <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Interface Preferences</h3>
              <p className="text-xs text-slate-400">Customize how admin tables and notices render</p>
            </div>
          </div>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-slate-800">Show Demo Data Banner</div>
              <div className="text-[11px] text-slate-500">Display the notice reminding reviewers data is mock</div>
            </div>
            <input
              type="checkbox"
              checked={form.interface.showDemoBanner}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  interface: { ...prev.interface, showDemoBanner: e.target.checked },
                }))
              }
              className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-slate-800">Compact Table Rows</div>
              <div className="text-[11px] text-slate-500">Tighter row spacing for denser data views</div>
            </div>
            <input
              type="checkbox"
              checked={form.interface.compactTables}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  interface: { ...prev.interface, compactTables: e.target.checked },
                }))
              }
              className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
            />
          </label>

          <div className="max-w-xs">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Default Users Table Page Size
            </label>
            <select
              value={form.interface.defaultPageSize}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  interface: { ...prev.interface, defaultPageSize: Number(e.target.value) },
                }))
              }
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value={5}>5 rows per page</option>
              <option value={8}>8 rows per page</option>
              <option value={12}>12 rows per page</option>
            </select>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Demo Data
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all"
          >
            <Save className="w-4 h-4" /> Save Settings (Demo)
          </button>
        </div>
      </form>

      <ConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        variant="danger"
        title="Reset All Admin Demo Data?"
        description="This clears your local edits to users, plans, subscriptions, and settings, restoring the original mock dataset."
        confirmLabel="Reset Demo Data"
      />

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}


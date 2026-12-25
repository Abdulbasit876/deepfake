'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Pencil } from 'lucide-react';
import { formatCurrency } from '@/lib/admin/constants';
import { PlanConfig, PlanPermissions, PlanStatus } from '@/lib/admin/types';
import { Modal } from '../shared/Modal';

interface PlanEditModalProps {
  plan: PlanConfig | null;
  onClose: () => void;
  onSave: (updated: Omit<PlanConfig, 'updatedAt'>) => void;
}

const PERMISSION_LABELS: { key: keyof PlanPermissions; label: string; desc: string }[] = [
  { key: 'imageDetection', label: 'Image Detection', desc: 'Allow JPG, PNG, WebP, GIF, BMP analysis' },
  { key: 'videoDetection', label: 'Video Detection', desc: 'Allow MP4, MOV, AVI, MKV, WebM analysis' },
  { key: 'audioDetection', label: 'Audio Detection', desc: 'Allow MP3, WAV, M4A, FLAC, AAC analysis' },
  { key: 'documentDetection', label: 'Document Detection', desc: 'Allow PDF, DOC, and DOCX analysis' },
  { key: 'detailedReports', label: 'Detailed Reports', desc: 'Allow full downloadable report exports' },
];

export const PlanEditModal: React.FC<PlanEditModalProps> = ({ plan, onClose, onSave }) => {
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('0');
  const [yearlyPrice, setYearlyPrice] = useState('0');
  const [quota, setQuota] = useState('10');
  const [maxFileSizeMB, setMaxFileSizeMB] = useState('25');
  const [retentionDays, setRetentionDays] = useState('14');
  const [status, setStatus] = useState<PlanStatus>('Active');
  const [permissions, setPermissions] = useState<PlanPermissions>({
    imageDetection: true,
    videoDetection: true,
    audioDetection: true,
    documentDetection: true,
    detailedReports: false,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!plan) return;
    setTab('edit');
    setError('');
    setName(plan.name);
    setTagline(plan.tagline);
    setMonthlyPrice(String(plan.monthlyPrice));
    setYearlyPrice(plan.yearlyPrice !== undefined ? String(plan.yearlyPrice) : '');
    setQuota(String(plan.monthlyDetectionQuota));
    setMaxFileSizeMB(String(plan.maxFileSizeMB));
    setRetentionDays(String(plan.historyRetentionDays));
    setStatus(plan.status);
    setPermissions({ ...plan.permissions });
  }, [plan]);

  if (!plan) return null;

  const handleSave = () => {
    const parsedMonthly = Number(monthlyPrice);
    const parsedYearly = yearlyPrice.trim() === '' ? undefined : Number(yearlyPrice);
    const parsedQuota = Number(quota);
    const parsedSize = Number(maxFileSizeMB);
    const parsedRetention = Number(retentionDays);

    if (!name.trim()) {
      setError('Plan name is required.');
      return;
    }
    if (Number.isNaN(parsedMonthly) || parsedMonthly < 0) {
      setError('Monthly price must be 0 or greater.');
      return;
    }
    if (parsedYearly !== undefined && (Number.isNaN(parsedYearly) || parsedYearly < 0)) {
      setError('Yearly price must be 0 or greater.');
      return;
    }
    if (Number.isNaN(parsedQuota) || parsedQuota < 1) {
      setError('Monthly detection quota must be at least 1.');
      return;
    }
    if (Number.isNaN(parsedSize) || parsedSize < 1) {
      setError('Maximum file size must be at least 1 MB.');
      return;
    }
    if (Number.isNaN(parsedRetention) || parsedRetention < 1) {
      setError('History retention must be at least 1 day.');
      return;
    }

    setError('');
    onSave({
      id: plan.id,
      name: name.trim(),
      tagline: tagline.trim(),
      monthlyPrice: parsedMonthly,
      yearlyPrice: parsedYearly,
      currency: plan.currency,
      monthlyDetectionQuota: Math.round(parsedQuota),
      maxFileSizeMB: Math.round(parsedSize),
      historyRetentionDays: Math.round(parsedRetention),
      status,
      permissions,
    });
    onClose();
  };

  return (
    <Modal
      open={Boolean(plan)}
      onClose={onClose}
      title={`Edit ${plan.id} Plan Configuration`}
      subtitle="Changes update the centralized frontend demo store only."
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all"
          >
            Save Changes (Demo)
          </button>
        </>
      }
    >
      {/* Mode Switch */}
      <div className="flex p-1 bg-slate-100 rounded-full mb-5 max-w-xs">
        <button
          type="button"
          onClick={() => setTab('edit')}
          className={`flex-1 py-1.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            tab === 'edit' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
          }`}
        >
          <Pencil className="w-3.5 h-3.5" /> Edit
        </button>
        <button
          type="button"
          onClick={() => setTab('preview')}
          className={`flex-1 py-1.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            tab === 'preview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
          }`}
        >
          <Eye className="w-3.5 h-3.5" /> Preview
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {tab === 'edit' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Plan Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Plan Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PlanStatus)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Short Description</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Monthly ($)</label>
              <input
                type="number"
                min={0}
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Yearly (opt. $)</label>
              <input
                type="number"
                min={0}
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Quota / mo</label>
              <input
                type="number"
                min={1}
                value={quota}
                onChange={(e) => setQuota(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Max Size (MB)</label>
              <input
                type="number"
                min={1}
                value={maxFileSizeMB}
                onChange={(e) => setMaxFileSizeMB(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="max-w-[200px]">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              History Retention (days)
            </label>
            <input
              type="number"
              min={1}
              value={retentionDays}
              onChange={(e) => setRetentionDays(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              Feature Permissions
            </h4>
            <div className="space-y-2">
              {PERMISSION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 cursor-pointer hover:bg-indigo-50/40 transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">{item.label}</div>
                    <div className="text-[11px] text-slate-500">{item.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={permissions[item.key]}
                    onChange={(e) =>
                      setPermissions((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200/80">
          <div className="bg-white rounded-3xl p-6 border-2 border-indigo-200 shadow-subtle space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {plan.id}
              </span>
              <span className="text-xs font-bold text-slate-500">{status}</span>
            </div>
            <div>
              <h4 className="text-xl font-extrabold text-slate-900">{name || plan.name}</h4>
              <p className="text-xs text-slate-500 mt-1">{tagline}</p>
            </div>
            <div className="pb-4 border-b border-slate-100">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatCurrency(Number(monthlyPrice) || 0, plan.currency)}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              {yearlyPrice.trim() !== '' && (
                <p className="text-xs text-indigo-600 font-semibold mt-1">
                  Yearly: {formatCurrency(Number(yearlyPrice) || 0, plan.currency)} / year
                </p>
              )}
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                {quota} monthly detections
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Up to {maxFileSizeMB} MB max file size
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                {retentionDays}-day history retention
              </li>
              {PERMISSION_LABELS.filter((p) => permissions[p.key]).map((p) => (
                <li key={p.key} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                  {p.label} enabled
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  );
};


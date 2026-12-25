'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Eye,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import {
  PAYMENT_STATUS_STYLES,
  PLAN_BADGE_STYLES,
  formatCurrency,
  formatShortDate,
} from '@/lib/admin/constants';
import { paymentService } from '@/lib/admin/services';
import { PaymentStatus, PaymentTransaction } from '@/lib/admin/types';
import { useAdminState } from '@/lib/admin/useAdminState';
import { DemoBanner } from '@/components/admin/shared/DemoBanner';
import { StatCard } from '@/components/admin/shared/StatCard';
import { StatusBadge } from '@/components/admin/shared/StatusBadge';
import { Modal } from '@/components/admin/shared/Modal';
import { Toast } from '@/components/admin/shared/Toast';

export default function AdminPaymentsPage() {
  const { state, hydrated } = useAdminState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedTxn, setSelectedTxn] = useState<PaymentTransaction | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const compact = state.settings.interface.compactTables;
  const currency = state.settings.platform.defaultCurrency;

  const summary = useMemo(() => {
    const payments = state.payments;
    return {
      revenue: payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0),
      paid: payments.filter((p) => p.status === 'Paid').length,
      pending: payments.filter((p) => p.status === 'Pending').length,
      failed: payments.filter((p) => p.status === 'Failed').length,
      refunded: payments.filter((p) => p.status === 'Refunded').length,
    };
  }, [state.payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.payments
      .filter((p) => {
        const matchQuery =
          !q ||
          p.transactionCode.toLowerCase().includes(q) ||
          p.userName.toLowerCase().includes(q) ||
          p.userEmail.toLowerCase().includes(q);
        const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
        const matchFrom = !dateFrom || p.date >= dateFrom;
        const matchTo = !dateTo || p.date <= dateTo;
        return matchQuery && matchStatus && matchFrom && matchTo;
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [state.payments, search, statusFilter, dateFrom, dateTo]);

  const handleExportCsv = () => {
    const csv = paymentService.exportToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `deepscan-demo-payments-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToast(`Exported ${filtered.length} demo transactions to CSV.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Payments &amp; Transactions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review mock transaction records, filter by status or date, and export demo CSV reports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <DemoBanner
        visible={hydrated && state.settings.interface.showDemoBanner}
        message="All payment records are mock demo data. No payment gateway is connected and no real financial transactions occur in this panel."
      />

      {/* 5 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <StatCard
          title="Total Revenue (Demo)"
          value={formatCurrency(summary.revenue, currency)}
          icon={DollarSign}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Successful"
          value={summary.paid}
          icon={CheckCircle2}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Pending"
          value={summary.pending}
          icon={Clock}
          iconClassName="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Failed"
          value={summary.failed}
          icon={XCircle}
          iconClassName="bg-rose-50 text-rose-600"
        />
        <StatCard
          title="Refunded"
          value={summary.refunded}
          icon={RotateCcw}
          iconClassName="bg-slate-100 text-slate-600"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-subtle flex flex-col xl:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transaction ID, name, or email..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PaymentStatus)}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl"
            aria-label="Filter by payment status"
          >
            <option value="ALL">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl"
            aria-label="From date"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl"
            aria-label="To date"
          />

          {(dateFrom || dateTo || statusFilter !== 'ALL' || search) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setDateFrom('');
                setDateTo('');
              }}
              className="px-3 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Transaction ID</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Currency</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 text-xs">
                    No mock transactions match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((txn) => (
                  <tr key={txn.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-5 font-mono text-xs font-bold text-slate-800 whitespace-nowrap`}>
                      {txn.transactionCode}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 font-semibold text-slate-800 whitespace-nowrap`}>
                      {txn.userName}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-500 whitespace-nowrap`}>
                      {txn.userEmail}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={PLAN_BADGE_STYLES[txn.planId]}>
                        {txn.planId}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 font-extrabold text-slate-900 whitespace-nowrap`}>
                      {formatCurrency(txn.amount, txn.currency)}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-500`}>
                      {txn.currency}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-600 whitespace-nowrap`}>
                      {txn.method}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4 text-xs text-slate-500 whitespace-nowrap`}>
                      {formatShortDate(txn.date)}
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-4`}>
                      <StatusBadge className={PAYMENT_STATUS_STYLES[txn.status]}>
                        {txn.status}
                      </StatusBadge>
                    </td>
                    <td className={`${compact ? 'py-2.5' : 'py-3.5'} px-5 text-right`}>
                      <button
                        type="button"
                        onClick={() => setSelectedTxn(txn)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                        title="View Transaction Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal */}
      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title={selectedTxn ? selectedTxn.transactionCode : ''}
        subtitle="Mock payment record (no real charge processed)"
        footer={
          <button
            type="button"
            onClick={() => setSelectedTxn(null)}
            className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
          >
            Close
          </button>
        }
      >
        {selectedTxn && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-[10px] font-bold uppercase text-slate-400">Customer</div>
                <div className="font-bold text-slate-900 mt-1">{selectedTxn.userName}</div>
                <div className="text-xs text-slate-500">{selectedTxn.userEmail}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-[10px] font-bold uppercase text-slate-400">Amount</div>
                <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {formatCurrency(selectedTxn.amount, selectedTxn.currency)}
                </div>
                <div className="text-xs text-slate-500">{selectedTxn.currency} • {selectedTxn.method}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-[10px] font-bold uppercase text-slate-400">Plan &amp; Date</div>
                <div className="font-bold text-slate-800 mt-1">{selectedTxn.planId} Plan</div>
                <div className="text-xs text-slate-500">{formatShortDate(selectedTxn.date)}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="text-[10px] font-bold uppercase text-slate-400">Status</div>
                <div className="mt-1.5">
                  <StatusBadge className={PAYMENT_STATUS_STYLES[selectedTxn.status]}>
                    {selectedTxn.status}
                  </StatusBadge>
                </div>
              </div>
            </div>

            {selectedTxn.notes && (
              <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs text-slate-600">
                <strong className="text-slate-800">Notes:</strong> {selectedTxn.notes}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}


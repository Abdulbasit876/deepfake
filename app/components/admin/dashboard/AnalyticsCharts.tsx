'use client';

import React from 'react';
import { formatCurrency } from '@/lib/admin/constants';
import { MonthlyMetricPoint } from '@/lib/admin/types';

export const RegistrationsAreaChart: React.FC<{ data: MonthlyMetricPoint[] }> = ({ data }) => {
  const maxVal = Math.max(1, ...data.map((d) => d.registrations));
  const width = 460;
  const height = 160;
  const padX = 24;
  const padY = 18;
  const stepX = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;

  const points = data.map((d, idx) => ({
    x: padX + idx * stepX,
    y: height - padY - (d.registrations / (maxVal * 1.2)) * (height - padY * 2),
    ...d,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : '';

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="adminRegGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - padY - t * (height - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#f1f5f9"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        <path d={areaPath} fill="url(#adminRegGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#4f46e5"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p) => (
          <g key={p.month}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-bold"
            >
              {p.registrations}
            </text>
            <text
              x={p.x}
              y={height - 2}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-semibold"
            >
              {p.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const RevenueBarChart: React.FC<{ data: MonthlyMetricPoint[]; currency?: string }> = ({
  data,
  currency = 'USD',
}) => {
  const maxVal = Math.max(1, ...data.map((d) => d.revenue));

  return (
    <div className="flex items-end justify-between gap-2 sm:gap-4 h-44 pt-6 px-1">
      {data.map((point) => {
        const pct = Math.max(8, Math.round((point.revenue / maxVal) * 100));
        return (
          <div key={point.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
            <span className="text-[10px] font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
              {formatCurrency(point.revenue, currency)}
            </span>
            <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100/70 rounded-xl overflow-hidden">
              <div
                className="w-full rounded-xl bg-gradient-to-t from-[#4f46e5] to-[#7c3aed] transition-all duration-500 group-hover:opacity-90"
                style={{ height: `${pct}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-slate-400">{point.month}</span>
          </div>
        );
      })}
    </div>
  );
};

export const PlanDistributionDonut: React.FC<{ freeCount: number; proCount: number }> = ({
  freeCount,
  proCount,
}) => {
  const total = Math.max(1, freeCount + proCount);
  const proPct = Math.round((proCount / total) * 100);
  const freePct = 100 - proPct;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const proArc = (proCount / total) * circumference;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center py-2">
      <div className="relative w-36 h-36 flex-shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#6366f1"
            strokeWidth="16"
            strokeDasharray={`${proArc} ${circumference}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-slate-900">{freeCount + proCount}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Users
          </span>
        </div>
      </div>

      <div className="space-y-3 w-full sm:w-auto min-w-[160px]">
        <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-indigo-500" />
            <span className="text-xs font-bold text-slate-800">Pro Plan</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-extrabold text-indigo-700">{proCount}</span>
            <span className="text-[10px] text-slate-500 ml-1">({proPct}%)</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-300" />
            <span className="text-xs font-bold text-slate-800">Free Plan</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-extrabold text-slate-700">{freeCount}</span>
            <span className="text-[10px] text-slate-500 ml-1">({freePct}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
};


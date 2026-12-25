'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Layers,
  Repeat,
  CreditCard,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ADMIN_NAV_ITEMS } from '@/lib/admin/constants';
import { authService } from '@/lib/auth/auth-service';

interface AdminSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const ICONS = {
  dashboard: LayoutDashboard,
  users: Users,
  plans: Layers,
  subscriptions: Repeat,
  payments: CreditCard,
  usage: Activity,
  settings: Settings,
} as const;

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  mobileOpen,
  onMobileClose,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await authService.logout();
    onMobileClose();
    router.push('/admin/login');
  };

  const navContent = (
    <div className="h-full flex flex-col justify-between p-4 sm:p-5 select-none">
      {/* Top */}
      <div>
        <div className="flex items-center justify-between pb-5 mb-3 border-b border-indigo-50/90">
          <div className="flex items-center gap-2 min-w-0">
            <Logo size="md" showText={!collapsed} href="/admin/dashboard" />
            {!collapsed && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/80 flex-shrink-0">
                Admin
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="space-y-1 pt-1" aria-label="Admin navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.key];
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin/dashboard' && pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                className={`group flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#ede9fe] text-indigo-700 shadow-sm shadow-indigo-100 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                } ${collapsed ? 'justify-center px-2' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105 ${
                    isActive
                      ? 'text-indigo-600 stroke-[2.3]'
                      : 'text-slate-400 group-hover:text-indigo-600'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom */}
      <div className="pt-4 space-y-2.5 border-t border-slate-100">
        {!collapsed ? (
          <div className="rounded-2xl p-3.5 bg-gradient-to-br from-indigo-50 via-purple-50/70 to-blue-50/40 border border-indigo-100/80 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-800">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Demo Admin Mode</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Changes save locally in your browser. Ready for backend API hookup.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              View Public Site <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <Link
            href="/"
            className="w-10 h-10 mx-auto rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors"
            title="View Public Site"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          title="Logout"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block bg-white border-r border-indigo-100/70 h-screen sticky top-0 transition-all duration-300 z-30 flex-shrink-0 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <div className="relative w-72 max-w-[82vw] bg-white h-full shadow-2xl z-10 flex flex-col">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};


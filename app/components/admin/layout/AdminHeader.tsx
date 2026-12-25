'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  Settings,
  LogOut,
  ChevronRight,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS } from '@/lib/admin/constants';
import { DemoAuthSession } from '@/lib/admin/types';
import { authService } from '@/lib/auth/auth-service';

interface AdminHeaderProps {
  session: DemoAuthSession;
  onMobileMenuToggle: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  session,
  onMobileMenuToggle,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = session.name;
  const displayEmail = session.email;
  const displayInitials = session.initials;

  const activeItem =
    ADMIN_NAV_ITEMS.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? ADMIN_NAV_ITEMS[0];

  const handleLogout = async () => {
    setMenuOpen(false);
    await authService.logout();
    router.push('/admin/login');
  };

  return (
    <header className="sticky top-0 z-20 bg-[#f4f5fd]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 border-b border-indigo-100/60 flex items-center justify-between gap-4">
      {/* Left: Mobile toggle + Breadcrumb / Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-white shadow-sm transition-all flex-shrink-0"
          aria-label="Open admin menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Link href="/admin/dashboard" className="hover:text-indigo-600 transition-colors">
              Admin
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-indigo-600 truncate">{activeItem.label}</span>
          </div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate leading-tight">
            {activeItem.label}
          </h1>
        </div>
      </div>

      {/* Right: Public site link + Admin Profile Dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
        <Link
          href="/"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-600 bg-white hover:bg-indigo-50/70 hover:text-indigo-600 border border-slate-200/80 shadow-subtle transition-all"
        >
          Public Site <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 bg-white hover:bg-indigo-50/50 border border-slate-200/80 rounded-full shadow-subtle transition-all"
            aria-expanded={menuOpen}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#3b82f6] to-[#4f46e5] text-white font-bold text-xs flex items-center justify-center shadow-sm">
              {displayInitials}
            </div>
            <div className="hidden md:flex flex-col items-start leading-tight pr-0.5">
              <span className="text-xs font-bold text-slate-800">{displayName}</span>
              <span className="text-[10px] font-medium text-slate-400">Admin</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-indigo-100 p-2 z-50">
                <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-800">{displayName}</p>
                  <p className="text-[11px] text-slate-400 truncate">{displayEmail}</p>
                  <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Demo Admin Session
                  </span>
                </div>
                <Link
                  href="/admin/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  Admin Settings
                </Link>
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-slate-400" />
                  Public Website
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors mt-1 border-t border-slate-100 pt-2.5"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Bell, Menu, User, Settings, LogOut, CheckCircle2, Shield } from 'lucide-react';
import { authService, getCachedUser, type AuthUser } from '@/lib/auth/auth-service';
import { ThemeToggle } from '../ui/ThemeToggle';

interface HeaderNotification {
  id: number;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
  href: string;
}

const INITIAL_NOTIFICATIONS: HeaderNotification[] = [
  {
    id: 1,
    title: 'Scan Finished: image_20261110.jpg',
    desc: 'AI Content Detected (78.5% confidence)',
    time: '2 mins ago',
    unread: true,
    href: '/results/image?file=image_20261110.jpg&from=history',
  },
  {
    id: 2,
    title: 'Scan History Updated',
    desc: 'Your recent scan is available to review or download',
    time: '1 hour ago',
    unread: true,
    href: '/history',
  },
  {
    id: 3,
    title: 'Account Security',
    desc: 'Manage your password and security settings anytime',
    time: 'Yesterday',
    unread: false,
    href: '/settings?tab=security',
  },
];

interface DashboardHeaderProps {
  onMobileMenuToggle: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onMobileMenuToggle }) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [notifications, setNotifications] = useState<HeaderNotification[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleNotificationClick = (item: HeaderNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    setShowNotifications(false);
    router.push(item.href);
  };

  useEffect(() => {
    const cached = getCachedUser();
    if (cached) {
      setCurrentUser(cached);
    } else {
      authService.getMe().then((u) => {
        if (u) setCurrentUser(u);
      });
    }
  }, []);

  const displayName = currentUser?.full_name || 'User';
  const displayEmail = currentUser?.email || '';
  const displayInitials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/history?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-[#f4f5fd]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 border-b border-indigo-100/60 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger + Search input */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-white shadow-sm transition-all"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search bar pill */}
        <form onSubmit={handleSearch} className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search anything..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200/80 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-subtle transition-all text-slate-700 placeholder-slate-400"
          />
        </form>
      </div>

      {/* Right: Theme Toggle, Notifications & Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 relative">
        {(showNotifications || showProfileMenu) && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => {
              setShowNotifications(false);
              setShowProfileMenu(false);
            }}
          />
        )}

        {/* Light / Dark Mode Toggle */}
        <ThemeToggle />

        {/* Notification Bell */}
        <div className="relative z-50">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2.5 rounded-full bg-white text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200/80 shadow-subtle transition-all relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full ring-2 ring-white flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-indigo-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">
                  Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                </span>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs text-indigo-600 font-semibold hover:underline"
                  >
                    Mark all as read
                  </button>
                ) : (
                  <span className="text-xs text-emerald-600 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> All read
                  </span>
                )}
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto mt-2">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className="w-full text-left py-2.5 px-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs flex items-center gap-1.5 ${n.unread ? 'font-bold text-slate-800' : 'font-semibold text-slate-600'}`}>
                        {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 flex-shrink-0" />}
                        {n.title}
                      </span>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.time}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{n.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="relative z-50">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 bg-white hover:bg-indigo-50/50 border border-slate-200/80 rounded-full shadow-subtle transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#3b82f6] to-[#4f46e5] text-white font-bold text-xs flex items-center justify-center shadow-sm">
              {displayInitials}
            </div>
            <span className="text-sm font-bold text-slate-700 hidden sm:inline-block">
              {displayName}
            </span>
          </button>

          {/* User Menu Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-indigo-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-bold text-slate-800">{displayName}</p>
                <p className="text-[11px] text-slate-400">{displayEmail}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
              >
                <User className="w-4 h-4 text-slate-400" />
                Profile Settings
              </Link>
              <Link
                href="/settings?tab=security"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
              >
                <Shield className="w-4 h-4 text-slate-400" />
                Security & Passwords
              </Link>
              <button
                onClick={async () => {
                  setShowProfileMenu(false);
                  await authService.logout();
                  router.push('/login');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors mt-1"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};


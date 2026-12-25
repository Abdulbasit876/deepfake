'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getInitials } from '@/lib/admin/constants';
import { DemoAuthSession } from '@/lib/admin/types';
import { authService } from '@/lib/auth/auth-service';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

interface AdminShellProps {
  children: React.ReactNode;
}

export const AdminShell: React.FC<AdminShellProps> = ({ children }) => {
  const router = useRouter();
  const [session, setSession] = useState<DemoAuthSession | null>(null);
  const [checked, setChecked] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    authService.verifyAdmin().then((admin) => {
      if (!active) return;
      if (!admin || admin.role !== 'ADMIN') {
        router.replace('/admin/login');
        return;
      }
      setSession({
        email: admin.email,
        name: admin.full_name,
        role: 'Platform Administrator',
        initials: getInitials(admin.full_name),
        rememberMe: true,
        loggedInAt: new Date().toISOString(),
      });
      setChecked(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!checked || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5fd]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Verifying admin authorization…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f4f5fd]">
      <AdminSidebar
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          session={session}
          onMobileMenuToggle={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};

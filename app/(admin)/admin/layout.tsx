'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AdminShell } from '@/components/admin/layout/AdminShell';

export default function AdminRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Keep /admin and /admin/login separate from the Admin Sidebar & Header shell
  if (pathname === '/admin' || pathname === '/admin/login') {
    return <>{children}</>;
  }

  return <AdminShell>{children}</AdminShell>;
}


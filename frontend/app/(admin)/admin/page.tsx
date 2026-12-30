'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/auth/auth-service';

export default function AdminEntryPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    authService.verifyAdmin().then((admin) => {
      if (!active) return;
      router.replace(admin ? '/admin/dashboard' : '/admin/login');
    });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f5fd]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Opening Admin Panel…</p>
      </div>
    </div>
  );
}

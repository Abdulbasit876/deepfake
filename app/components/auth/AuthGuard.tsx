'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/auth/auth-service';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const router = useRouter();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let active = true;
    authService.getMe().then((user) => {
      if (!active) return;
      if (!user) {
        router.replace('/login');
        return;
      }
      setVerified(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5fd]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Verifying session…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};


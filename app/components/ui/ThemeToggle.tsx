'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'deepscan_theme';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const shouldBeDark = saved === 'dark' || (!saved && root.classList.contains('dark'));
    root.classList.toggle('dark', shouldBeDark);
    setIsDark(shouldBeDark);
    setMounted(true);

    const handleSync = (e: Event) => {
      const next = (e as CustomEvent<'light' | 'dark'>).detail;
      if (next === 'dark' || next === 'light') {
        setIsDark(next === 'dark');
      }
    };
    window.addEventListener('deepscan-theme-change', handleSync);
    return () => window.removeEventListener('deepscan-theme-change', handleSync);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    const nextMode = nextDark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', nextDark);
    window.localStorage.setItem(STORAGE_KEY, nextMode);
    setIsDark(nextDark);
    window.dispatchEvent(new CustomEvent('deepscan-theme-change', { detail: nextMode }));
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`p-2.5 rounded-full bg-white text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200/80 shadow-subtle transition-all inline-flex items-center justify-center ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {mounted && isDark ? (
        <Sun className="w-4 h-4 text-amber-400" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
    </button>
  );
};


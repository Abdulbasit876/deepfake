'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  ChevronDown,
  Mail,
  ArrowRight,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';

const faqs = [
  {
    q: 'Which file types can I upload for analysis?',
    a: 'You can upload Images (JPG, PNG, WebP, GIF, BMP), Videos (MP4, MOV, AVI, MKV, WebM), Audio (MP3, WAV, M4A, FLAC, AAC), PDF files, and Word documents (DOC, DOCX) up to 100 MB.',
  },
  {
    q: 'Where can I view or download my previous scan results?',
    a: 'Open Scan History from the sidebar. Each row has a View icon to open the full result breakdown and a Download icon for that scan.',
  },
  {
    q: 'Are detection scores guaranteed proof?',
    a: 'No. Detection results are probability-based estimates, not absolute proof. Always review scores carefully alongside original sources and context.',
  },
  {
    q: 'How do I update my account details or password?',
    a: 'Go to Settings from the sidebar to update your profile name, email, or security options.',
  },
];

export default function HelpSupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Help &amp; Support
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Quick answers and ways to reach us if you need help
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: FAQs (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200/80 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-indigo-600 flex-shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Quick Contact & Info (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Need More Help?</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Send us a message with your question or feedback and we will get back to you.
              </p>
              <p className="text-xs font-semibold text-indigo-600 mt-2">
                support@docuscan.com
              </p>
            </div>
            <Link
              href="/contact"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all"
            >
              Open Contact Page <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <FileCheck2 className="w-4 h-4 text-indigo-600" />
              <span>Quick Links</span>
            </div>
            <div className="flex flex-col gap-2 text-xs font-semibold text-slate-600">
              <Link href="/analysis" className="hover:text-indigo-600 transition-colors">
                → Start New Analysis
              </Link>
              <Link href="/history" className="hover:text-indigo-600 transition-colors">
                → View Scan History
              </Link>
              <Link href="/settings" className="hover:text-indigo-600 transition-colors">
                → Account Settings
              </Link>
            </div>
          </div>

          <div className="bg-indigo-50/70 rounded-3xl p-5 border border-indigo-100 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Avoid sharing sensitive personal documents or passwords when submitting support inquiries.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


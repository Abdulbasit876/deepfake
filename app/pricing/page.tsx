'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ChevronDown,
  Info,
  ShieldCheck
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const freeFeatures = [
    '5 monthly scans (referenced in the current signup flow)',
    'Access to supported file types: Images, Video, Audio, PDF, Word',
    'Standard AI vs. Real probability breakdown',
    'Basic scan history table and search filters',
    'Report summary previews',
    'Upload limit: up to 100 MB per file (current upload UI)',
  ];

  const proFeatures = [
    'Higher monthly scan allowance [editable placeholder]',
    'All supported file types: Images, Video, Audio, PDF, Word',
    'Detailed result views including page-by-page document breakdown',
    'Extended scan history retention [planned]',
    'Downloadable verification report exports [planned backend export]',
    'Priority inquiry response via Contact page',
  ];

  const comparisonRows = [
    { feature: 'Monthly Scan Limit', free: '5 scans / month', pro: '[Editable Quota]' },
    { feature: 'Supported Formats', free: 'Image, Video, Audio, PDF, Word', pro: 'Image, Video, Audio, PDF, Word' },
    { feature: 'Max Upload Size (UI)', free: '100 MB', pro: '100 MB (expandable)' },
    { feature: 'Score Breakdown & Labels', free: 'Included', pro: 'Included' },
    { feature: 'Document Page-by-Page View', free: 'Preview access', pro: 'Full report workflow' },
    { feature: 'Scan History', free: 'Standard', pro: 'Extended (planned)' },
    { feature: 'Report Downloads', free: 'Summary preview', pro: 'Full PDF export (planned)' },
    { feature: 'Support Channel', free: 'Contact form', pro: 'Priority contact response' },
  ];

  const faqs = [
    {
      question: 'Is there a free plan to try DocuScan?',
      answer:
        'Yes. The Free plan lets you sign up without a credit card and explore the dashboard and analysis workspace across all supported file formats.',
    },
    {
      question: 'Are paid subscriptions and monthly limits enforced right now?',
      answer:
        'Not yet. No payment gateway or backend quota enforcement is currently connected in this repository. The Pro price and expanded limits shown above are editable placeholders representing how the planned tiers are structured.',
    },
    {
      question: 'How do I upgrade from Free to Pro?',
      answer:
        'While online checkout is not yet configured, you can select Request Pro Access to send an inquiry through the Contact page and we will follow up regarding access once billing is enabled.',
    },
    {
      question: 'Which file types are supported?',
      answer:
        'The analysis upload screen currently accepts images (JPG, PNG, WebP, GIF, BMP), videos (MP4, MOV, AVI, MKV, WebM), audio files (MP3, WAV, M4A, FLAC, AAC), PDF documents, and Word files (DOC, DOCX) up to 100 MB.',
    },
    {
      question: 'Do detection results guarantee whether a file is real or fake?',
      answer:
        'No. Both Free and Pro plans rely on probability-based indicators rather than absolute proof. Scores should always be interpreted carefully alongside context and manual review.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f8f9ff] via-[#f2f4fc] to-[#eef0fc]">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="relative pt-14 pb-12 overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[420px] bg-gradient-to-tr from-indigo-300/20 via-purple-300/20 to-pink-200/20 blur-3xl -z-10 rounded-full pointer-events-none" />
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700 backdrop-blur-sm mb-5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Simple, Transparent Plans</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Choose the Plan That{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] to-[#7c3aed]">
                Fits Your Review Needs
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed">
              Start on the Free plan to explore DocuScan across supported media types, or move to Pro when you need higher usage and fuller reporting workflows.
            </p>
          </div>
        </section>

        {/* Billing Status Notice */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
          <div className="p-4 rounded-2xl bg-white/80 border border-indigo-100 shadow-subtle flex items-start gap-3">
            <Info className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-slate-800">Editable Pricing Note:</strong> Payment processing and automatic quota enforcement are not yet connected to a backend in this project. The Pro price and allowance below are marked as placeholders so they can be updated once billing is configured.
            </p>
          </div>
        </div>

        {/* Two Pricing Cards: FREE & PRO ONLY */}
        <section className="pb-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* FREE PLAN */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-subtle flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    FREE
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold text-slate-900">Free Plan</h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  A starting option for exploring the detection workspace and testing sample files.
                </p>

                <div className="mt-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-slate-900">$0</span>
                    <span className="text-sm font-medium text-slate-500">/ month</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    No credit card required
                  </p>
                </div>

                <ul className="mt-6 space-y-3">
                  {freeFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/signup"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
                >
                  Start Free <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* PRO PLAN (Subtle emphasis using existing theme) */}
            <div className="bg-white rounded-3xl p-8 border-2 border-indigo-500 shadow-card flex flex-col justify-between relative">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    PRO
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-sm">
                    More Capacity
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold text-slate-900">Pro Plan</h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  Designed for regular reviewers who need higher monthly usage and fuller reporting workflows.
                </p>

                <div className="mt-6 pb-6 border-b border-indigo-100">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] to-[#7c3aed]">
                      $[XX]
                    </span>
                    <span className="text-sm font-medium text-slate-500">/ month</span>
                  </div>
                  <p className="text-xs text-indigo-600 font-medium mt-1">
                    Editable placeholder — configure before launch
                  </p>
                </div>

                <ul className="mt-6 space-y-3">
                  {proFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/contact"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-bold text-white bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] shadow-md shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:opacity-95 transition-all"
                >
                  Request Pro Access <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Comparison Table */}
        <section className="py-16 bg-white/70 border-y border-indigo-50/80">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Compare Free vs Pro
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-2">
                A side-by-side look at what is included and what is planned
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-4 px-6">Capability</th>
                      <th className="py-4 px-6">Free</th>
                      <th className="py-4 px-6 text-indigo-700">Pro</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {comparisonRows.map((row) => (
                      <tr key={row.feature} className="hover:bg-indigo-50/20 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-slate-800">{row.feature}</td>
                        <td className="py-3.5 px-6 text-slate-600">{row.free}</td>
                        <td className="py-3.5 px-6 text-indigo-700 font-medium">{row.pro}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Small FAQ Section */}
        <section className="py-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              Common questions about plans, limits, and how upgrading works
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-subtle overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-indigo-600 flex-shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-0 text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 p-5 rounded-2xl bg-white/80 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Have a question about plans?</h3>
                <p className="text-xs text-slate-500">Reach out and our team will be glad to clarify.</p>
              </div>
            </div>
            <Link
              href="/contact"
              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 hover:underline flex-shrink-0"
            >
              Contact Us →
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}


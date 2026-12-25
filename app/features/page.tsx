import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  Image as ImageIcon,
  Video as VideoIcon,
  Mic,
  FileText,
  FileCode,
  BarChart3,
  Clock,
  Download,
  CheckCircle2,
  Sparkles,
  UploadCloud,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export const metadata: Metadata = {
  title: 'Features — DeepScan AI Detection',
  description:
    'Explore DeepScan features for image, video, audio, PDF, and Word document AI detection, scan history, and structured reports.',
};

export default function FeaturesPage() {
  const detectionFeatures = [
    {
      title: 'Image Analysis',
      description:
        'Check photos and graphics (JPG, PNG, WebP, GIF, BMP) for common signs of synthetic generation or visual manipulation.',
      points: [
        'AI vs. Real probability breakdown bars',
        'High-level pattern and likely source notes',
        'Visual preview with hover overlay indicator',
      ],
      icon: ImageIcon,
      color: 'from-blue-500 to-indigo-600',
      href: '/analysis?type=image',
    },
    {
      title: 'Video Analysis',
      description:
        'Inspect video clips (MP4, MOV, AVI, MKV, WebM) across sampled timestamps to spot potential deepfake or editing cues.',
      points: [
        'Frame-by-frame status summary across the clip',
        'Playback preview card with timeline view',
        'Structured indicators for facial consistency',
      ],
      icon: VideoIcon,
      color: 'from-indigo-500 to-purple-600',
      href: '/analysis?type=video',
    },
    {
      title: 'Audio & Voice Analysis',
      description:
        'Review voice recordings (MP3, WAV, M4A, FLAC, AAC) for synthetic speech patterns and cloned audio characteristics.',
      points: [
        'Interactive waveform preview player',
        'Human voice vs. synthetic likelihood scores',
        'Plain-English notes on acoustic cues',
      ],
      icon: Mic,
      color: 'from-purple-500 to-pink-600',
      href: '/analysis?type=audio',
    },
    {
      title: 'PDF & Word Document Analysis',
      description:
        'Examine multi-page PDF, DOC, and DOCX files to review text writing patterns and flag pages with mixed or embedded content.',
      points: [
        'Page-by-page navigation and status tags',
        'Highlighted text snippets for closer review',
        'Separate score indicators for embedded images',
      ],
      icon: FileText,
      color: 'from-rose-500 to-indigo-600',
      href: '/analysis?type=pdf',
    },
  ];

  const platformTools = [
    {
      title: 'Flexible File Upload',
      description:
        'Drag and drop files up to 100 MB in the analysis workspace, or try built-in sample files for images, videos, PDFs, and Word documents.',
      icon: UploadCloud,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Clear Result Labels',
      description:
        'Outcomes are grouped into readable labels—Real, Likely AI, Mixed Content, or AI Generated—paired with percentage bars rather than a bare yes/no flag.',
      icon: BarChart3,
      iconBg: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Filterable Scan History',
      description:
        'Search past scans by file name or result label and filter entries by media type (Image, Video, PDF, Word, or Audio).',
      icon: Clock,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Report Previews & Exports',
      description:
        'Open concise summary views for individual scans, inspect key observations, and trigger PDF report downloads directly from the workspace.',
      icon: Download,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  const scoreLabels = [
    {
      label: 'Real',
      style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      description: 'Low synthetic score. No strong AI indicators were surfaced during review.',
    },
    {
      label: 'Mixed Content',
      style: 'bg-amber-50 text-amber-700 border-amber-200',
      description: 'Both human-like and AI-like signals appear—common in edited or multi-page files.',
    },
    {
      label: 'Likely AI',
      style: 'bg-orange-50 text-orange-700 border-orange-200',
      description: 'Notable synthetic indicators detected, though manual verification is advised.',
    },
    {
      label: 'AI Generated',
      style: 'bg-rose-50 text-rose-700 border-rose-200',
      description: 'High likelihood of synthetic generation based on the evaluated patterns.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f8f9ff] via-[#f2f4fc] to-[#eef0fc]">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <section className="relative pt-14 pb-16 overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[420px] bg-gradient-to-tr from-indigo-300/20 via-purple-300/20 to-pink-200/20 blur-3xl -z-10 rounded-full pointer-events-none" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700 backdrop-blur-sm mb-5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Platform Capabilities</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Tools Built to Inspect{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] to-[#7c3aed]">
                Every Supported Format
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-2xl mx-auto">
              DeepScan brings image, video, audio, and document review into one consistent dashboard—with structured confidence breakdowns instead of black-box answers.
            </p>
          </div>
        </section>

        {/* Detection Modules */}
        <section className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {detectionFeatures.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-subtle hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-5">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${item.color} flex items-center justify-center text-white shadow-md flex-shrink-0`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <h2 className="text-xl font-bold text-slate-900">{item.title}</h2>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {item.description}
                    </p>

                    <ul className="space-y-2.5 mb-6">
                      {item.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-slate-600">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    Open in Analysis Workspace <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Word Document & Multi-format Strip */}
        <section className="py-16 bg-white/70 border-y border-indigo-50/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Workspace &amp; Reporting Features
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-2">
                Supporting tools that make reviewing and organizing detections straightforward
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {platformTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.title}
                    className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle"
                  >
                    <div className={`w-11 h-11 rounded-2xl ${tool.iconBg} flex items-center justify-center mb-4`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-1.5">{tool.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{tool.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Understanding Result Labels */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                Readable Output
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                How Results Are Labeled
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Automated detectors estimate probability—they cannot prove authenticity with absolute certainty. DeepScan uses four status labels alongside score bars to help you weigh each finding carefully.
              </p>
              <div className="pt-2 flex items-start gap-3 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                <ShieldCheck className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 leading-relaxed">
                  Always treat automated scores as one signal alongside source verification, metadata checks, and human review.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {scoreLabels.map((item) => (
                <div
                  key={item.label}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle space-y-3"
                >
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${item.style}`}
                  >
                    {item.label}
                  </span>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16 bg-gradient-to-r from-indigo-900 via-[#1c1854] to-slate-950 text-white relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Want to See These Features in Action?
            </h2>
            <p className="mt-3 text-indigo-200 text-base max-w-2xl mx-auto">
              Start with a file upload or compare the Free and Pro plans.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/analysis"
                className="px-8 py-3.5 rounded-full font-bold text-indigo-950 bg-white hover:bg-slate-100 shadow-lg hover:scale-105 transition-all"
              >
                Start Free Scan
              </Link>
              <Link
                href="/pricing"
                className="px-8 py-3.5 rounded-full font-semibold text-white bg-indigo-700/60 hover:bg-indigo-700 border border-indigo-400/40 transition-all"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

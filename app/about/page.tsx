import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ShieldCheck,
  Target,
  Lightbulb,
  Image as ImageIcon,
  Video as VideoIcon,
  Mic,
  FileText,
  FileCode,
  Workflow,
  Scale,
  Lock,
  Sparkles,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export const metadata: Metadata = {
  title: 'About — DeepScan AI Detection',
  description:
    'Learn about DeepScan, our mission, supported detection capabilities, approach to confidence scores, and privacy-conscious handling.',
};

export default function AboutPage() {
  const capabilities = [
    {
      title: 'Image Analysis',
      description:
        'Supports common image formats (JPG, PNG, WebP, GIF, BMP) and presents visual likelihood scores alongside brief pattern notes.',
      icon: ImageIcon,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Video Analysis',
      description:
        'Supports MP4, MOV, AVI, MKV, and WebM files, reviewing clips across timestamps to surface potential manipulation indicators.',
      icon: VideoIcon,
      iconBg: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Audio Analysis',
      description:
        'Supports MP3, WAV, M4A, FLAC, and AAC recordings with a waveform view and scores separating natural speech cues from synthetic audio.',
      icon: Mic,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'PDF & Word Analysis',
      description:
        'Supports PDF, DOC, and DOCX files with page-by-page status views, highlighted text snippets, and flags for embedded images.',
      icon: FileText,
      iconBg: 'bg-rose-50 text-rose-600',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Format Routing',
      text: 'When you pick or drop a file, DeepScan checks its file extension and size (up to 100 MB in the current upload interface) and routes it to the matching analysis view.',
    },
    {
      step: '02',
      title: 'Pattern Inspection',
      text: 'Each media category focuses on signals relevant to that format—visual consistency in images, frame-level checks in video, vocal traits in audio, and page-level text cues in documents.',
    },
    {
      step: '03',
      title: 'Structured Reporting',
      text: 'Findings are summarized using probability bars, status labels (Real, Mixed Content, Likely AI, or AI Generated), and short observations you can review or save as a report preview.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f8f9ff] via-[#f2f4fc] to-[#eef0fc]">
      <Navbar />

      <main className="flex-1">
        {/* Hero / Intro */}
        <section className="relative pt-14 pb-16 overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[420px] bg-gradient-to-tr from-indigo-300/20 via-purple-300/20 to-pink-200/20 blur-3xl -z-10 rounded-full pointer-events-none" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700 backdrop-blur-sm mb-5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>About the Project</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Making AI Content Review{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] to-[#7c3aed]">
                Clearer &amp; More Responsible
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-2xl mx-auto">
              DeepScan is a university Final Year Project designed as a unified workspace for inspecting digital media and documents for signs of AI generation or manipulation.
            </p>
          </div>
        </section>

        {/* About Our Platform / Mission / Why We Built This */}
        <section className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">About Our Platform</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                DeepScan brings multi-format AI detection into a single web application. Rather than focusing on just one media type, it provides dedicated inspection views for images, videos, audio clips, PDFs, and Word documents so users can examine suspicious files in one organized workflow.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Digital authenticity matters whenever people evaluate news clips, academic submissions, voice messages, or online images. Our mission is to make reviewing potential AI manipulation more accessible by presenting clear indicators that help users make more informed decisions—without overpromising certainty.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Lightbulb className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Why We Built This Platform</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Modern generative tools make it increasingly difficult to tell authentic media apart from altered or synthetic files by eye or ear alone. We built DeepScan to explore how a straightforward interface can organize analysis results, scan history, and report summaries across everyday file formats.
              </p>
            </div>
          </div>
        </section>

        {/* Our Detection Capabilities */}
        <section className="py-16 bg-white/70 border-y border-indigo-50/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Our Detection Capabilities
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-2">
                Categories currently supported across the DeepScan upload and results workspace
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {capabilities.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle"
                  >
                    <div className={`w-11 h-11 rounded-2xl ${cap.iconBg} flex items-center justify-center mb-4`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-1.5">{cap.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{cap.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How Our Technology Works */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Workflow Overview
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-4 tracking-tight">
              How Our Technology Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              A straightforward three-stage process designed to turn raw file uploads into readable summaries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-subtle space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Workflow className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-extrabold tracking-widest text-indigo-400">
                    STAGE {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-white/80 border border-indigo-100 flex items-start gap-3 max-w-3xl mx-auto">
            <AlertCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-slate-800">Project Status Note:</strong> This repository currently implements the interactive frontend experience using sample analysis results. Backend inference models and live database persistence are planned as separate integration steps.
            </p>
          </div>
        </section>

        {/* Approach to Accuracy & Privacy */}
        <section id="privacy" className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Accuracy */}
            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Scale className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Our Approach to Accuracy</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                AI detection tools produce probabilistic predictions and confidence scores—not guaranteed proof. Even strong models can generate false positives (flagging genuine content) or false negatives (missing heavily edited or newly generated media).
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Heavy compression, resizing, screenshots, paraphrasing, and mixed human-AI editing can all lower reliability. Results in DeepScan should always be reviewed carefully alongside original sources, context, and human judgment before drawing conclusions.
              </p>
            </div>

            {/* Privacy and Responsible Use */}
            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-subtle space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Privacy &amp; Responsible Use</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                In the current application, selected files and contact form attachments are handled locally within your browser session. There is no connected cloud file store, public gallery, or third-party advertising tracker receiving uploaded files.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Because automated detection is imperfect, we encourage responsible use: avoid making academic, legal, or reputational accusations based solely on a single detection score, and respect others&apos; privacy when submitting media for review.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16 bg-gradient-to-r from-indigo-900 via-[#1c1854] to-slate-950 text-white relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Explore the DeepScan Workspace
            </h2>
            <p className="mt-3 text-indigo-200 text-base max-w-2xl mx-auto">
              Try a file upload or reach out if you have questions about the project, feedback, or collaboration.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/analysis"
                className="px-8 py-3.5 rounded-full font-bold text-indigo-950 bg-white hover:bg-slate-100 shadow-lg hover:scale-105 transition-all"
              >
                Start Free Scan
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-semibold text-white bg-indigo-700/60 hover:bg-indigo-700 border border-indigo-400/40 transition-all"
              >
                Contact Us <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}


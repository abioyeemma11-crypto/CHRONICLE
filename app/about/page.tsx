'use client';

import React from 'react';
import Link from 'next/link';
import { AuthProvider } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Shield, Eye, Settings, Heart, ArrowRight, Zap, RefreshCw, Feather } from 'lucide-react';
import { motion } from 'motion/react';

export default function AboutPage() {
  const values = [
    {
      icon: <Shield className="h-6 w-6 text-indigo-600" />,
      title: 'Editorial Trust',
      desc: 'We verify facts, avoid hyperbole, and maintain complete independence from corporate sponsor requirements. Trust is harder to gain than lose.'
    },
    {
      icon: <Eye className="h-6 w-6 text-emerald-600" />,
      title: 'Visual Restraint',
      desc: 'We believe digital systems should be light, responsive, and free of clutter. White space is our greatest ally in directing viewer concentration.'
    },
    {
      icon: <Zap className="h-6 w-6 text-amber-600" />,
      title: 'Technical Integrity',
      desc: 'No placeholder codes, no empty links. Every script, module, and page serves a strict functional outcome, utilizing modern web structures.'
    },
    {
      icon: <RefreshCw className="h-6 w-6 text-rose-600" />,
      title: 'Consistent Practice',
      desc: 'We publish high-caliber pieces continuously, adhering to robust proofreading and collaborative peer-review pipelines before printing.'
    }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50" id="about-page-root">
        <Navbar />

        {/* Hero header */}
        <header className="relative bg-white py-16 sm:py-20 border-b border-neutral-100" id="about-hero">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-mono font-medium text-neutral-800 uppercase tracking-wide">
                EDITORIAL VISION
              </span>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
                Who we are & <span className="text-neutral-500">what we stand for.</span>
              </h1>
              <p className="text-neutral-500 font-sans text-lg leading-relaxed">
                Chronicle was established to fill a major gap in modern online reading: the absence of high-fidelity, beautifully written technical and design-focused journals that respect the viewer.
              </p>
            </div>
          </div>
          {/* Accent decoration */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-neutral-100/50 rounded-full blur-3xl pointer-events-none" />
        </header>

        {/* Main section */}
        <main className="flex-grow mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-24" id="about-main">
          
          {/* Mission & Story */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center" id="about-story">
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-neutral-900">
                The Chronicle Story: Built Out of Restraint
              </h2>
              <p className="text-sm text-neutral-500 leading-relaxed font-sans">
                Our team started as a loose collective of web developers, product managers, and financial analysts who grew tired of the modern internet. Standard blogs had become visual obstacle courses of overlays, tracking cookies, and keyword-stuffed placeholders designed to appease machine algorithms instead of humans.
              </p>
              <p className="text-sm text-neutral-500 leading-relaxed font-sans">
                We asked a simple question: *What if we built a digital journal with zero marketing clutter, featuring immaculate typography and real-world editorial workflow?*
              </p>
              <p className="text-sm text-neutral-500 leading-relaxed font-sans">
                The result is **Chronicle**. We engineered a custom role-based platform that enforces high standards of verification:
              </p>
              <ul className="space-y-2 text-xs font-mono text-neutral-600 pl-4 border-l-2 border-neutral-300">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
                  AUTHORS/EDITORS compile deep technical concepts
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
                  EDITOR IN CHIEF coordinates peer-review queues
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
                  ADMINISTRATORS preserve server-side audit logs
                </li>
              </ul>
            </div>

            <div className="relative border border-neutral-200 bg-white rounded-2xl p-8 shadow-sm overflow-hidden">
              <div className="space-y-4">
                <Feather className="h-10 w-10 text-neutral-900" />
                <blockquote className="text-neutral-700 italic font-sans text-base leading-relaxed">
                  &quot;Software development is the craft of organizing complexity. Our design mirrors this philosophy. By removing visual noise, we let the structural beauty of technical thought emerge naturally.&quot;
                </blockquote>
                <div>
                  <p className="text-sm font-semibold text-neutral-900">Julian Sterling</p>
                  <p className="text-xs text-neutral-400 font-mono">Editor in Chief, Chronicle</p>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 text-9xl font-display font-black leading-none text-neutral-100 select-none pointer-events-none">
                &quot;
              </div>
            </div>
          </section>

          {/* Value Grid */}
          <section className="space-y-10" id="about-values">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-neutral-900">
                Core Editorial Pillars
              </h2>
              <p className="text-neutral-500 text-sm font-sans">
                We hold ourselves to a set of distinct operational parameters to guarantee that every piece of text we publish serves the viewer with intention.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((v, i) => (
                <div key={i} className="border border-neutral-200 bg-white rounded-xl p-6 shadow-sm flex flex-col gap-4">
                  <div className="h-12 w-12 rounded-lg bg-neutral-50 flex items-center justify-center shrink-0 border border-neutral-100">
                    {v.icon}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-neutral-900 text-lg">
                      {v.title}
                    </h3>
                    <p className="text-xs text-neutral-500 leading-relaxed font-sans">
                      {v.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA panel */}
          <section className="border border-neutral-200 bg-white rounded-2xl p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-sm" id="about-cta">
            <div className="max-w-2xl mx-auto space-y-6">
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                Ready to explore the Chronicle catalog?
              </h3>
              <p className="text-sm text-neutral-500 font-sans leading-relaxed">
                Dozens of high-impact journal entries are ready to browse. Use our filter widgets to organize posts by Pillars (Technology, Design, Finance).
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  href="/blog"
                  className="rounded-lg bg-neutral-950 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  Browse Articles <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 px-5 py-3 text-sm font-semibold text-neutral-700 transition-colors inline-flex items-center justify-center"
                >
                  Contact Our Editors
                </Link>
              </div>
            </div>
          </section>

        </main>

        <Footer />
      </div>
  );
}

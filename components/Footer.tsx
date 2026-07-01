'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please provide a valid email.');
      return;
    }

    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-neutral-200 bg-white" id="footer-container">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          {/* Brand block */}
          <div className="space-y-6 xl:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded bg-neutral-900 text-white font-display font-bold text-base">
                C
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-neutral-900">
                CHRONICLE
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-neutral-500 font-sans">
              A crafted platform designed for sharing professional-grade technical concepts, editorial restraint, and minimalist user experiences. Built with pure intention.
            </p>
            <p className="text-xs text-neutral-400 font-mono">
              Current Time: 2026 UTC
            </p>
          </div>

          {/* Links and newsletter */}
          <div className="mt-12 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-neutral-400">
                  Platform
                </h3>
                <ul role="list" className="mt-4 space-y-3">
                  <li>
                    <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      Home Page
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      Articles Directory
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      Contact Team
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-neutral-400">
                  Categories
                </h3>
                <ul role="list" className="mt-4 space-y-3">
                  <li>
                    <Link href="/blog?category=Technology" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      Technology
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog?category=Design" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      Design
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog?category=Finance" className="text-sm text-neutral-500 hover:text-neutral-950 transition-colors">
                      Finance
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Newsletter form */}
            <div>
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-neutral-400">
                Newsletter
              </h3>
              <p className="mt-4 text-sm text-neutral-500">
                Get notified of new editorial drops. No spam, ever.
              </p>
              
              <AnimatePresence mode="wait">
                {!subscribed ? (
                  <motion.form
                    key="form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubscribe}
                    className="mt-4 sm:flex sm:max-w-md gap-2"
                  >
                    <div className="relative w-full">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Mail className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Enter your email"
                        className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-950"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mt-3 flex w-full items-center justify-center rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 focus:outline-none sm:mt-0 sm:w-auto gap-1"
                    >
                      Subscribe
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-4 flex items-center gap-2 rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-700"
                  >
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                    <span>Welcome to Chronicle newsletter! Keep an eye on your inbox.</span>
                  </motion.div>
                )}
              </AnimatePresence>
              {error && <p className="mt-1.5 text-xs text-red-600 font-sans">{error}</p>}
            </div>
          </div>
        </div>

        {/* Legal line */}
        <div className="mt-12 border-t border-neutral-100 pt-8 sm:flex sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-400 font-sans">
            &copy; {new Date().getFullYear()} Chronicle Inc. All rights reserved. Built with pure Next.js static and API rendering.
          </p>
          <p className="mt-4 text-xs text-neutral-400 font-mono sm:mt-0">
            Locally Saved Data Mode • Fully Secure
          </p>
        </div>
      </div>
    </footer>
  );
}

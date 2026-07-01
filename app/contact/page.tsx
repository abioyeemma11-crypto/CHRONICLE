'use client';

import React, { useState } from 'react';
import { AuthProvider } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess('');
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message || 'Your message has been sent successfully.');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setError(data.error || 'Failed to submit contact request.');
      }
    } catch (e) {
      console.error('Contact submit error:', e);
      setError('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: 'How can I submit an editorial draft?',
      a: 'Register an account and sign up. Then, ask an administrator to assign the Editor role, and use our document creation tools to submit a review draft.'
    },
    {
      q: 'What is your standard editorial review duration?',
      a: 'The Editor in Chief typically reviews pending drafts in the editorial queue within 48 to 72 business hours. Feedback and approval logs are tracked securely.'
    },
    {
      q: 'Can I request database or account deletion?',
      a: 'Yes, absolutely. Since this is an offline-friendly sandbox application, you can request full profile deletions. System administrators can delete accounts from the directory.'
    }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50" id="contact-page-root">
        <Navbar />

        {/* Header banner */}
        <header className="bg-white py-12 border-b border-neutral-200" id="contact-hero">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
                Contact Our Editors
              </h1>
              <p className="mt-2 text-sm text-neutral-500 font-sans leading-relaxed">
                Have an inquiry about guest publications, peer-review procedures, or need general help? Fill out the secure form below. We respond promptly.
              </p>
            </div>
          </div>
        </header>

        {/* Contact Section */}
        <main className="flex-grow mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12" id="contact-main">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm space-y-6">
              <h3 className="font-display font-bold text-lg text-neutral-950 border-b border-neutral-100 pb-3">
                Platform Coordinates
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-mono text-neutral-400">EMAIL SUPPORT</p>
                    <p className="text-sm font-semibold text-neutral-900">editors@chronicle.io</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-mono text-neutral-400">TELEPHONE DIRECT</p>
                    <p className="text-sm font-semibold text-neutral-900">+1 (800) 555-0190</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-mono text-neutral-400">OFFICE HQ</p>
                    <p className="text-sm font-semibold text-neutral-900">100 Pine Street, Floor 12</p>
                    <p className="text-xs text-neutral-500">San Francisco, CA 94111</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick FAQ accordion */}
            <div className="space-y-4">
              <h3 className="font-display font-bold text-lg text-neutral-900 flex items-center gap-1.5 px-1">
                <HelpCircle className="h-4.5 w-4.5 text-neutral-500" /> Frequently Asked Questions
              </h3>
              
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm space-y-1.5">
                    <h4 className="text-sm font-bold text-neutral-900 font-sans">{faq.q}</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed font-sans">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
              <h3 className="font-display font-bold text-xl text-neutral-950 border-b border-neutral-100 pb-4">
                Send a Secure Message
              </h3>

              <AnimatePresence mode="wait">
                {success && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0 }}
                    className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700"
                  >
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Message Received</p>
                      <p className="text-xs mt-1 text-green-600 leading-relaxed">{success}</p>
                    </div>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0 }}
                    className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Submission Failure</p>
                      <p className="text-xs mt-1 text-red-600 leading-relaxed">{error}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-xs font-mono text-neutral-400 mb-1.5">
                      YOUR FULL NAME
                    </label>
                    <input
                      type="text"
                      required
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. John Doe"
                      className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 px-3.5 text-sm text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-mono text-neutral-400 mb-1.5">
                      EMAIL ADDRESS
                    </label>
                    <input
                      type="email"
                      required
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. name@example.com"
                      className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 px-3.5 text-sm text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-xs font-mono text-neutral-400 mb-1.5">
                    SUBJECT TOPIC
                    </label>
                  <input
                    type="text"
                    required
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="e.g. Feedback on design architecture"
                    className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 px-3.5 text-sm text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-mono text-neutral-400 mb-1.5">
                    DETAILED MESSAGE
                  </label>
                  <textarea
                    required
                    rows={5}
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Compile your inquiry here..."
                    className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 px-3.5 text-sm text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white py-3 px-4 text-sm font-semibold transition-all focus:outline-none disabled:opacity-50"
                  >
                    <Send className="h-4.5 w-4.5" />
                    {submitting ? 'Transmitting...' : 'Transmit Message'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>

        <Footer />
      </div>
  );
}

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthProvider, useAuth } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Mail, Lock, User as UserIcon, AlertCircle, ArrowRight, Eye, EyeOff, CheckCircle2, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AuthPageLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <div className="h-16 bg-white border-b border-neutral-200" />
      <div className="flex-grow flex items-center justify-center p-4">
        <div className="h-96 w-96 bg-neutral-100 rounded-xl animate-pulse" />
      </div>
    </div>
  );
}

function AuthInnerPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(
    (searchParams.get('tab') === 'signup' ? 'signup' : 'signin')
  );

  // Sign In State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirm, setSignUpConfirm] = useState('');

  // Password visibility states
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirm, setShowSignUpConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleQuickFill = (email: string, pass: string) => {
    setActiveTab('signin');
    setSignInEmail(email);
    setSignInPassword(pass);
    setError('');
  };

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signInEmail, password: signInPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess('Authentication approved. Returning to homepage...');
        await refreshUser();
        setTimeout(() => {
          router.push('/');
        }, 800);
      } else {
        setError(data.error || 'Authentication denied. Please check credentials.');
      }
    } catch (err) {
      console.error('Sign in submit error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    if (signUpPassword !== signUpConfirm) {
      setError('Passwords do not match.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signUpName,
          email: signUpEmail,
          password: signUpPassword,
          confirmPassword: signUpConfirm,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess('Account created successfully. Returning to homepage...');
        await refreshUser();
        setTimeout(() => {
          router.push('/');
        }, 800);
      } else {
        setError(data.error || 'Registration failed.');
      }
    } catch (err) {
      console.error('Sign up submit error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50" id="auth-page-root">
      {/* Minimal Dedicated Auth Header */}
      <header className="py-5 px-4 sm:px-6 lg:px-8 border-b border-neutral-200/50 bg-white" id="auth-minimal-header">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white font-display font-bold text-sm">
              C
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-neutral-900">
              CHRONICLE
            </span>
          </Link>
          <Link href="/" className="text-xs font-mono font-bold text-neutral-500 hover:text-neutral-900 transition-colors">
            ← BACK TO HOMEPAGE
          </Link>
        </div>
      </header>

      <main className="flex-grow flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Brand visual column */}
        <div className="lg:col-span-5 space-y-6 lg:pr-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-neutral-400">
              <ShieldCheck className="h-4 w-4" /> SECURED PORTAL SYSTEM
            </span>
            <h2 className="font-display text-3xl font-extrabold text-neutral-950 sm:text-4xl">
              Secure Editorial Workspace
            </h2>
          </div>
          <p className="text-sm text-neutral-500 font-sans leading-relaxed">
            Sign in to like entries, participate in peer review queues, manage categories, moderate reader comments, and assign administrative privileges depending on roles.
          </p>

          <div className="rounded-xl border border-neutral-200 bg-neutral-100/50 p-4 space-y-3">
            <h4 className="text-xs font-mono font-bold text-neutral-700 tracking-wider uppercase flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span> Sandbox Access accounts
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Sandbox evaluation credentials and multi-role controls have been migrated to the dedicated <strong>Admin Page</strong>.
            </p>
            <Link 
              href="/admin-page"
              className="inline-flex w-full justify-center items-center gap-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white py-2 text-xs font-semibold transition-all shadow-sm"
              id="goto-admin-page-btn"
            >
              Go to Admin Page →
            </Link>
          </div>
        </div>

        {/* Input box column */}
        <div className="lg:col-span-7 w-full max-w-md mx-auto">
          <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
            
            {/* Tab switchers */}
            <div className="grid grid-cols-2 p-1 bg-neutral-100 rounded-xl border border-neutral-200/50">
              <button
                onClick={() => {
                  setActiveTab('signin');
                  setError('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'signin'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setActiveTab('signup');
                  setError('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'signup'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Status alerts */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2.5 rounded-lg border border-red-100 bg-red-50 p-3 text-xs text-red-700"
                >
                  <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                  <span className="font-sans font-medium">{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2.5 rounded-lg border border-green-100 bg-green-50 p-3 text-xs text-green-700"
                >
                  <CheckCircle2 className="h-4.5 w-4.5 text-green-500 shrink-0 mt-0.5" />
                  <span className="font-sans font-medium">{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sign In Form */}
            {activeTab === 'signin' ? (
              <form onSubmit={handleSignInSubmit} className="space-y-4" id="signin-form">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type="email"
                        required
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        placeholder="your@email.com"
                        className="block w-full pl-9 pr-3 py-2 border border-neutral-200 bg-neutral-50 rounded-lg text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline mb-1">
                      <label className="block text-xs font-mono text-neutral-400">
                        PASSWORD
                      </label>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type={showSignInPassword ? "text" : "password"}
                        required
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full pl-9 pr-10 py-2 border border-neutral-200 bg-neutral-50 rounded-lg text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignInPassword(!showSignInPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600 focus:outline-none"
                        aria-label={showSignInPassword ? "Hide password" : "Show password"}
                      >
                        {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white py-3 px-4 text-xs font-semibold focus:outline-none transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Verifying Session...' : 'Sign In'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            ) : (
              // Sign Up Form
              <form onSubmit={handleSignUpSubmit} className="space-y-4" id="signup-form">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      YOUR PUBLIC DISPLAY NAME
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <UserIcon className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={signUpName}
                        onChange={(e) => setSignUpName(e.target.value)}
                        placeholder="e.g. Eleanor Vance"
                        className="block w-full pl-9 pr-3 py-2 border border-neutral-200 bg-neutral-50 rounded-lg text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type="email"
                        required
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        placeholder="e.g. support@domain.com"
                        className="block w-full pl-9 pr-3 py-2 border border-neutral-200 bg-neutral-50 rounded-lg text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      PASSWORD (MINIMUM 6 CHARS)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type={showSignUpPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full pl-9 pr-10 py-2 border border-neutral-200 bg-neutral-50 rounded-lg text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600 focus:outline-none"
                        aria-label={showSignUpPassword ? "Hide password" : "Show password"}
                      >
                        {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      CONFIRM PASSWORD
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type={showSignUpConfirm ? "text" : "password"}
                        required
                        minLength={6}
                        value={signUpConfirm}
                        onChange={(e) => setSignUpConfirm(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full pl-9 pr-10 py-2 border border-neutral-200 bg-neutral-50 rounded-lg text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpConfirm(!showSignUpConfirm)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600 focus:outline-none"
                        aria-label={showSignUpConfirm ? "Hide password" : "Show password"}
                      >
                        {showSignUpConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white py-3 px-4 text-xs font-semibold focus:outline-none transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Provisioning Account...' : 'Register Account'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            )}

            <div className="text-center pt-2">
              <span className="text-[10px] text-neutral-400 font-mono">
                Secure Session Cookies • Pure SSR Next.js
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<AuthPageLoading />}>
      <AuthInnerPage />
    </Suspense>
  );
}

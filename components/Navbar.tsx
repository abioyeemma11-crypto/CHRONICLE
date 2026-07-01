'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import { Menu, X, User as UserIcon, LogOut, FileText, Sun, Moon, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact' },
    { name: 'Admin Page', href: '/admin-page' },
  ];

  const handleLogout = async () => {
    const ok = await logout();
    if (ok) {
      setDropdownOpen(false);
      router.push('/');
    }
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-neutral-200 dark:border-neutral-800 bg-white/85 dark:bg-neutral-950/85 backdrop-blur-md" id="navbar-container">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2" id="logo-link">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 font-display font-bold text-lg">
                C
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                CHRONICLE
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex md:items-center md:space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 font-sans text-sm font-medium transition-colors ${
                  isActive(link.href) ? 'text-neutral-950 dark:text-white' : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                }`}
                id={`nav-link-${link.name.toLowerCase()}`}
              >
                {link.name}
                {isActive(link.href) && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute bottom-0 left-0 h-0.5 w-full bg-neutral-950 dark:bg-white"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop Auth Buttons / User Menu */}
          <div className="hidden md:flex md:items-center md:gap-3">
            {!loading && (
              <>
                {user ? (
                  <div className="relative">
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 py-1.5 px-3.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      id="user-menu-button"
                    >
                      <span className="h-6 w-6 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 text-xs flex items-center justify-center font-display font-bold uppercase">
                        {user.name.charAt(0)}
                      </span>
                      <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                      <span className="rounded-full bg-neutral-200/70 px-1.5 py-0.5 text-[10px] font-mono uppercase text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
                        {user.role}
                      </span>
                    </button>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <>
                          {/* Overlay click catcher */}
                          <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg ring-1 ring-black/5 focus:outline-none z-50 dark:border-neutral-800 dark:bg-neutral-900"
                          >
                            <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-850 mb-1">
                              <p className="text-xs text-neutral-400 font-mono">Signed in as</p>
                              <p className="text-sm font-medium text-neutral-950 dark:text-white truncate">{user.email}</p>
                            </div>
                            <Link
                              href="/dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                              id="dropdown-dashboard-link"
                            >
                              <LayoutDashboard className="h-4 w-4 text-neutral-400 dark:text-neutral-500" />
                              My Dashboard
                            </Link>
                            <button
                              onClick={handleLogout}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              id="dropdown-logout-button"
                            >
                              <LogOut className="h-4 w-4 text-red-400" />
                              Sign Out
                            </button>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/auth?tab=signup"
                      className="rounded-lg bg-neutral-950 px-4 py-2 font-sans text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
                      id="navbar-signup-link"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50 transition-colors"
              aria-label="Toggle Menu"
              id="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 md:hidden overflow-hidden"
            id="mobile-drawer"
          >
            <div className="space-y-1 px-4 py-3 pb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-base font-medium transition-colors ${
                    isActive(link.href)
                      ? 'bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white font-semibold'
                      : 'text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                  id={`mobile-nav-link-${link.name.toLowerCase()}`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="border-t border-neutral-100 dark:border-neutral-850 pt-3 mt-3">
                {!loading && (
                  <>
                    {user ? (
                      <div className="space-y-2">
                        <div className="px-3 py-1">
                          <p className="text-xs text-neutral-400 font-mono">Signed in as</p>
                          <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">{user.name}</p>
                          <span className="inline-block mt-1 rounded-full bg-neutral-100 dark:bg-neutral-900 px-2 py-0.5 text-[10px] font-mono uppercase text-neutral-600 dark:text-neutral-400">
                            {user.role}
                          </span>
                        </div>
                        <Link
                          href="/dashboard"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-base font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors"
                          id="mobile-dashboard-link"
                        >
                          <LayoutDashboard className="h-5 w-5 text-neutral-400 dark:text-neutral-500" />
                          My Dashboard
                        </Link>
                        <button
                          onClick={async () => {
                            setMobileMenuOpen(false);
                            await handleLogout();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          id="mobile-logout-button"
                        >
                          <LogOut className="h-5 w-5 text-red-400" />
                          Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="px-3">
                        <Link
                          href="/auth?tab=signup"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex justify-center w-full rounded-lg bg-neutral-950 py-2.5 font-sans text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
                          id="mobile-signup-link"
                        >
                          Get Started
                        </Link>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

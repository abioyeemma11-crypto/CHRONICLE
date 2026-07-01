'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  Shield, 
  Users, 
  FileText, 
  Check, 
  X, 
  Key, 
  Database, 
  Lock, 
  Layers, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle,
  Eye,
  Settings,
  Activity,
  Archive,
  RefreshCw,
  FolderTree,
  Tag,
  Image as ImageIcon,
  MessageSquare,
  Mail,
  BarChart3,
  FileSpreadsheet,
  Terminal,
  LogOut,
  UserCheck,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type RoleType = 'admin' | 'chief' | 'editor';

export default function AdminPage() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();
  
  // Interactive Simulator States
  const [selectedSimRole, setSelectedSimRole] = useState<RoleType>('admin');
  const [matrixHoveredRow, setMatrixHoveredRow] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<RoleType>('admin');
  
  // Auth States
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const credentials = {
    admin: { email: 'admin@blog.com', pass: 'admin123', label: 'Administrator' },
    chief: { email: 'chief@blog.com', pass: 'chief123', label: 'Editor-In-Chief' },
    editor: { email: 'editor@blog.com', pass: 'editor123', label: 'Editor' },
  };

  const handleInstantLogin = async (roleKey: RoleType) => {
    const cred = credentials[roleKey];
    setLoadingRole(roleKey);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (user) {
        await logout();
      }

      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cred.email, password: cred.pass }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(`Access established! Signed in as ${cred.label}.`);
        await refreshUser();
        setTimeout(() => {
          router.push('/dashboard');
        }, 1000);
      } else {
        setErrorMsg(data.error || 'Authentication failed on Supabase backend.');
      }
    } catch (err: any) {
      console.error('Instant login error:', err);
      setErrorMsg('A network error occurred. Please verify your Supabase configuration.');
    } finally {
      setLoadingRole(null);
    }
  };

  // Permission Matrix Data
  const matrixData = [
    { feature: 'View Dashboard', admin: true, chief: true, editor: true },
    { feature: 'Create Posts', admin: true, chief: true, editor: true },
    { feature: 'Edit Own Posts', admin: true, chief: true, editor: true },
    { feature: 'Edit Any Post', admin: true, chief: true, editor: false },
    { feature: 'Delete Own Drafts', admin: true, chief: true, editor: true },
    { feature: 'Delete Any Post', admin: true, chief: true, editor: false },
    { feature: 'Submit for Review', admin: true, chief: true, editor: true },
    { feature: 'Approve Posts', admin: true, chief: true, editor: false },
    { feature: 'Reject Posts', admin: true, chief: true, editor: false },
    { feature: 'Publish Posts', admin: true, chief: true, editor: false },
    { feature: 'Unpublish Posts', admin: true, chief: true, editor: false },
    { feature: 'Schedule Posts', admin: true, chief: true, editor: false },
    { feature: 'Manage Categories', admin: true, chief: true, editor: false },
    { feature: 'Manage Tags', admin: true, chief: true, editor: false },
    { feature: 'Moderate Comments', admin: true, chief: true, editor: 'Limited' },
    { feature: 'View Analytics', admin: true, chief: 'Limited', editor: false },
    { feature: 'Manage Users', admin: true, chief: false, editor: false },
    { feature: 'Assign Roles', admin: true, chief: false, editor: false },
    { feature: 'Website Settings', admin: true, chief: false, editor: false },
    { feature: 'Security Logs', admin: true, chief: false, editor: false },
    { feature: 'Backup Management', admin: true, chief: false, editor: false },
  ];

  // Dynamic Sidebar Menu Items mapping
  const sidebarMenus: Record<RoleType, Array<{ name: string; icon: any; isSectionHeader?: boolean }>> = {
    admin: [
      { name: 'Dashboard', icon: Layers },
      { name: 'USERS', icon: Users, isSectionHeader: true },
      { name: 'All Users', icon: Users },
      { name: 'Add User', icon: UserCheck },
      { name: 'Roles', icon: Sliders },
      { name: 'Permissions', icon: Shield },
      { name: 'POSTS', icon: FileText, isSectionHeader: true },
      { name: 'All Posts', icon: FileText },
      { name: 'Drafts', icon: FileText },
      { name: 'Published', icon: FileText },
      { name: 'Pending Review', icon: FileText },
      { name: 'SYSTEMS', icon: Settings, isSectionHeader: true },
      { name: 'Categories', icon: FolderTree },
      { name: 'Tags', icon: Tag },
      { name: 'Media Library', icon: ImageIcon },
      { name: 'Comments', icon: MessageSquare },
      { name: 'Messages', icon: Mail },
      { name: 'Analytics', icon: BarChart3 },
      { name: 'Reports', icon: FileSpreadsheet },
      { name: 'Activity Logs', icon: Terminal },
      { name: 'Website Settings', icon: Settings },
      { name: 'Profile', icon: Users },
      { name: 'Logout', icon: LogOut },
    ],
    chief: [
      { name: 'Dashboard', icon: Layers },
      { name: 'ARTICLES', icon: FileText, isSectionHeader: true },
      { name: 'Pending Review', icon: FileText },
      { name: 'Published', icon: FileText },
      { name: 'Drafts', icon: FileText },
      { name: 'EDITORIAL PIPELINE', icon: Sliders, isSectionHeader: true },
      { name: 'Editorial Queue', icon: Sliders },
      { name: 'Categories', icon: FolderTree },
      { name: 'Comments', icon: MessageSquare },
      { name: 'Notifications', icon: Shield },
      { name: 'Profile', icon: Users },
      { name: 'Logout', icon: LogOut },
    ],
    editor: [
      { name: 'Dashboard', icon: Layers },
      { name: 'MY WORKSPACE', icon: FileText, isSectionHeader: true },
      { name: 'My Articles', icon: FileText },
      { name: 'Create Article', icon: FileText },
      { name: 'Drafts', icon: FileText },
      { name: 'Submitted Articles', icon: FileText },
      { name: 'INTERACTIONS', icon: MessageSquare, isSectionHeader: true },
      { name: 'Comments', icon: MessageSquare },
      { name: 'Profile', icon: Users },
      { name: 'Logout', icon: LogOut },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-amber-500/30" id="admin-page-root">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-12 space-y-16">
        
        {/* Page Hero Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-mono font-bold text-amber-400">
            <Shield className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
            ROLE-BASED ACCESS CONTROL (RBAC) HUB
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-white">
            System Admin Controller
          </h1>
          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed font-sans">
            Explore the hierarchical permissions system governing the blog. View the authorization matrix, simulate dynamic sidebar navigation structures, and perform instant authentication handshakes.
          </p>
        </div>

        {/* Action Alerts Block */}
        <AnimatePresence mode="wait">
          {(successMsg || errorMsg) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-xl mx-auto p-4 rounded-xl border border-neutral-800 flex items-start gap-3 text-xs shadow-xl bg-neutral-900"
            >
              {successMsg ? (
                <div className="flex items-start gap-2.5 text-emerald-400 w-full">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-emerald-300">Session Synchronized</p>
                    <p className="text-neutral-300">{successMsg}</p>
                    <p className="font-mono text-[9px] text-neutral-400 animate-pulse mt-1">Redirecting to secure dashboard viewport...</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 text-rose-400 w-full">
                  <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-rose-300">Credential Handshake Rejected</p>
                    <p className="text-neutral-300">{errorMsg}</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* SECTION 1: ROLE EXPLORER */}
        <div className="max-w-4xl mx-auto w-full space-y-6">
            <div className="border-b border-neutral-800 pb-3">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-amber-500" />
                1. System Access Credentials & Authority
              </h2>
              <p className="text-xs text-neutral-400 mt-1 font-sans">
                Select a structural role card to inspect assigned authorities and triggers. Use the button to login instantly.
              </p>
            </div>

            {/* TAB SELECTOR FOR ROLES */}
            <div className="flex bg-neutral-900 p-1.5 rounded-xl border border-neutral-800 gap-1">
              {(['admin', 'chief', 'editor'] as RoleType[]).map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    setActiveTab(role);
                    setSelectedSimRole(role);
                  }}
                  className={`flex-1 text-center py-2 px-3 rounded-lg text-xs font-bold transition-all capitalize ${
                    activeTab === role
                      ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {role === 'admin' ? 'Super Admin' : role === 'chief' ? 'Editor-In-Chief' : 'Editor'}
                </button>
              ))}
            </div>

            {/* DYNAMIC CARD RENDER FOR THE ACTIVE TAB */}
            <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 space-y-6 shadow-xl">
              
              {activeTab === 'admin' && (
                <div className="space-y-5" id="spec-panel-admin">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <span className="text-[10px] font-mono bg-amber-950/80 text-amber-300 border border-amber-900/50 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                        Role Level 1 • Root Clearance
                      </span>
                      <h3 className="text-lg font-bold text-white mt-1">Administrator (Super Admin)</h3>
                    </div>
                    <button
                      onClick={() => handleInstantLogin('admin')}
                      disabled={loadingRole !== null}
                      className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-200 text-black py-2 px-4 rounded-xl text-xs font-bold transition-all shadow disabled:opacity-50"
                    >
                      {loadingRole === 'admin' ? (
                        <RefreshCw className="h-3 w-3 animate-spin text-black" />
                      ) : (
                        'Instant Sign-In ⚡'
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    The Administrator has unrestricted master keys to all systems, database logs, and server archives. Responsible for operational safety guards and backend diagnostics.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 bg-[#0d0d0d] p-4 rounded-xl border border-neutral-800">
                      <h4 className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-wider">Dashboard Viewports</h4>
                      <ul className="text-xs space-y-1.5 text-neutral-300 font-sans">
                        <li className="flex items-center gap-1.5">✓ User directory management</li>
                        <li className="flex items-center gap-1.5">✓ Role and granular privilege settings</li>
                        <li className="flex items-center gap-1.5">✓ Advanced analytics & custom reports</li>
                        <li className="flex items-center gap-1.5">✓ Security audit activity logs</li>
                        <li className="flex items-center gap-1.5">✓ Backup and system settings</li>
                      </ul>
                    </div>

                    <div className="space-y-2 bg-[#0d0d0d] p-4 rounded-xl border border-neutral-800">
                      <h4 className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">Administrative Capabilities</h4>
                      <ul className="text-xs space-y-1.5 text-neutral-300 font-sans">
                        <li className="flex items-center gap-1.5 text-emerald-400 font-semibold">✓ Create, demote, suspend, restore users</li>
                        <li className="flex items-center gap-1.5">✓ View, edit, or delete any content</li>
                        <li className="flex items-center gap-1.5">✓ Sync records to Supabase tables</li>
                        <li className="flex items-center gap-1.5">✓ Moderate any reviews and discussions</li>
                        <li className="flex items-center gap-1.5">✓ Configure active site layouts</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'chief' && (
                <div className="space-y-5" id="spec-panel-chief">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <span className="text-[10px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-900/50 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                        Role Level 2 • Editorial Authority
                      </span>
                      <h3 className="text-lg font-bold text-white mt-1">Editor-in-Chief</h3>
                    </div>
                    <button
                      onClick={() => handleInstantLogin('chief')}
                      disabled={loadingRole !== null}
                      className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-200 text-black py-2 px-4 rounded-xl text-xs font-bold transition-all shadow disabled:opacity-50"
                    >
                      {loadingRole === 'chief' ? (
                        <RefreshCw className="h-3 w-3 animate-spin text-black" />
                      ) : (
                        'Instant Sign-In ⚡'
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    Manages editorial flows, post-submission checks, and categorization. The Editor-In-Chief controls exactly what gets printed publicly but is locked out of structural core server operations.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 bg-[#0d0d0d] p-4 rounded-xl border border-neutral-800">
                      <h4 className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">Dashboard Viewports</h4>
                      <ul className="text-xs space-y-1.5 text-neutral-300 font-sans">
                        <li className="flex items-center gap-1.5">✓ Pending content review queue</li>
                        <li className="flex items-center gap-1.5">✓ Published & draft catalogs</li>
                        <li className="flex items-center gap-1.5">✓ Dynamic category taxonomy</li>
                        <li className="flex items-center gap-1.5">✓ Multi-post comment moderation</li>
                        <li className="flex items-center gap-1.5">✓ System notifications feed</li>
                      </ul>
                    </div>

                    <div className="space-y-2 bg-[#0d0d0d] p-4 rounded-xl border border-neutral-800">
                      <h4 className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider">Access Restrictions</h4>
                      <ul className="text-xs space-y-1.5 text-neutral-400 font-sans">
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Cannot create administrators</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Cannot alter user records</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Blocked from global config values</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Blocked from database sync controls</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ No system audit log files view</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'editor' && (
                <div className="space-y-5" id="spec-panel-editor">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <span className="text-[10px] font-mono bg-blue-950/80 text-blue-300 border border-blue-900/50 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                        Role Level 3 • Author Workspace
                      </span>
                      <h3 className="text-lg font-bold text-white mt-1">Editor</h3>
                    </div>
                    <button
                      onClick={() => handleInstantLogin('editor')}
                      disabled={loadingRole !== null}
                      className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-200 text-black py-2 px-4 rounded-xl text-xs font-bold transition-all shadow disabled:opacity-50"
                    >
                      {loadingRole === 'editor' ? (
                        <RefreshCw className="h-3 w-3 animate-spin text-black" />
                      ) : (
                        'Instant Sign-In ⚡'
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    Editors are pure content authors. They write posts, modify drafts, and submit finalized items for review. They can manage comments directly made on their specific postings.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 bg-[#0d0d0d] p-4 rounded-xl border border-neutral-800">
                      <h4 className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-wider">Dashboard Viewports</h4>
                      <ul className="text-xs space-y-1.5 text-neutral-300 font-sans">
                        <li className="flex items-center gap-1.5">✓ &ldquo;My Articles&rdquo; personalized board</li>
                        <li className="flex items-center gap-1.5">✓ Write/Create fresh draft module</li>
                        <li className="flex items-center gap-1.5">✓ Draft and revision status lists</li>
                        <li className="flex items-center gap-1.5">✓ Feedback notes viewer</li>
                        <li className="flex items-center gap-1.5">✓ Direct comment tracking</li>
                      </ul>
                    </div>

                    <div className="space-y-2 bg-[#0d0d0d] p-4 rounded-xl border border-neutral-800">
                      <h4 className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider">Access Restrictions</h4>
                      <ul className="text-xs space-y-1.5 text-neutral-400 font-sans">
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Cannot publish articles directly</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Cannot approve external posts</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ Cannot delete any published articles</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ No user directory or role editing</li>
                        <li className="flex items-center gap-1.5 text-rose-400">✗ No global settings or analytics panels</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Sandbox info disclaimer */}
              <div className="flex gap-2 text-[10px] text-neutral-500 font-mono items-center border-t border-neutral-800 pt-4">
                <Database className="h-3.5 w-3.5 text-neutral-500" />
                <span>ENVIRONMENT PARAMETER: ACTIVE SECURE SESSION COOKIE WITH HS256 JWT ENCRYPTION.</span>
              </div>

            </div>
        </div>

        {/* SECTION 2: INTERACTIVE PERMISSION MATRIX */}
        <div className="space-y-6">
          <div className="border-b border-neutral-800 pb-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Shield className="h-5 w-5 text-amber-500" />
              3. Interactive Permission Matrix Specification
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              Hover over matrix cells to inspect how granular security rules apply dynamically to each endpoint.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-neutral-800 shadow-xl bg-neutral-900">
            <table className="w-full text-left border-collapse" id="permission-matrix-table">
              <thead>
                <tr className="bg-neutral-950 border-b border-neutral-800 text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
                  <th className="px-6 py-4">System Capability / Feature</th>
                  <th className="px-6 py-4 text-center">Admin (Super)</th>
                  <th className="px-6 py-4 text-center">Editor-in-Chief</th>
                  <th className="px-6 py-4 text-center">Editor (Author)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850 text-xs">
                {matrixData.map((row, index) => {
                  const isHovered = matrixHoveredRow === index;
                  return (
                    <tr
                      key={index}
                      onMouseEnter={() => setMatrixHoveredRow(index)}
                      onMouseLeave={() => setMatrixHoveredRow(null)}
                      className={`transition-all ${
                        isHovered 
                          ? 'bg-neutral-850/60 text-white' 
                          : 'text-neutral-300'
                      }`}
                    >
                      <td className="px-6 py-3.5 font-semibold font-sans flex items-center gap-2">
                        <ChevronRight className={`h-3 w-3 text-neutral-600 transition-transform ${isHovered ? 'translate-x-1 text-emerald-400' : ''}`} />
                        {row.feature}
                      </td>
                      
                      {/* ADMIN COLUMN */}
                      <td className="px-6 py-3.5 text-center">
                        <div className="inline-flex items-center justify-center bg-emerald-950/80 text-emerald-400 border border-emerald-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                          <Check className="h-3 w-3 mr-1" /> ALLOWED
                        </div>
                      </td>

                      {/* EDITOR-IN-CHIEF COLUMN */}
                      <td className="px-6 py-3.5 text-center">
                        {row.chief === true ? (
                          <div className="inline-flex items-center justify-center bg-emerald-950/80 text-emerald-400 border border-emerald-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                            <Check className="h-3 w-3 mr-1" /> ALLOWED
                          </div>
                        ) : row.chief === 'Limited' ? (
                          <div className="inline-flex items-center justify-center bg-amber-950/80 text-amber-400 border border-amber-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                            LIMITED
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-center bg-rose-950/80 text-rose-400 border border-rose-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                            <X className="h-3 w-3 mr-1" /> DENIED
                          </div>
                        )}
                      </td>

                      {/* EDITOR COLUMN */}
                      <td className="px-6 py-3.5 text-center">
                        {row.editor === true ? (
                          <div className="inline-flex items-center justify-center bg-emerald-950/80 text-emerald-400 border border-emerald-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                            <Check className="h-3 w-3 mr-1" /> ALLOWED
                          </div>
                        ) : row.editor === 'Limited' ? (
                          <div className="inline-flex items-center justify-center bg-amber-950/80 text-amber-400 border border-amber-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                            LIMITED
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-center bg-rose-950/80 text-rose-400 border border-rose-900/40 px-2.5 py-1 rounded-full font-mono font-bold text-[10px]">
                            <X className="h-3 w-3 mr-1" /> DENIED
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 3: SYSTEM SECURITY REQUIREMENTS COMPLIANCE */}
        <div className="space-y-6">
          <div className="border-b border-neutral-800 pb-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Lock className="h-5 w-5 text-amber-500" />
              4. Security Enforcements Verification
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-sans">
              The platform actively guarantees security using full-stack middleware checks. Look through our active audit rules:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-neutral-500">RULE GUARD 01</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 animate-pulse">ACTIVE</span>
              </div>
              <h4 className="font-bold text-white text-sm font-sans">Strict Route Middleware Access</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                Prevents unauthorized layout view access simply by manipulating browser address endpoints. If a session role does not map to a path&apos;s target tier, the route immediately defaults back to home.
              </p>
            </div>

            <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-neutral-500">RULE GUARD 02</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 animate-pulse">ACTIVE</span>
              </div>
              <h4 className="font-bold text-white text-sm font-sans">Server-Side Validation</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                The frontend hidden elements serve pure UX cleanliness. Real security exists on the server! Every API action route checks session clearance before returning rows.
              </p>
            </div>

            <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-neutral-500">RULE GUARD 03</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 animate-pulse">ACTIVE</span>
              </div>
              <h4 className="font-bold text-white text-sm font-sans">Audit Trail Logger</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                All critical admin operations, like user suspensions, role promotions, and article publishing logs, are written to our database log catalog for auditing.
              </p>
            </div>

          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}

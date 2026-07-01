'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Post } from '@/lib/db';
import { 
  Search, 
  ArrowRight, 
  Eye, 
  Calendar, 
  BookOpen, 
  Clock, 
  Star, 
  TrendingUp, 
  Sparkles, 
  Feather, 
  Users, 
  Flame, 
  CheckCircle2,
  Mail,
  LayoutDashboard
} from 'lucide-react';
import { motion } from 'motion/react';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await fetch('/api/posts');
        if (res.ok) {
          const data = await res.json();
          setPosts(data.posts || []);
        }
      } catch (e) {
        console.error('Failed to load posts on home:', e);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/blog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleQuickTagClick = (tag: string) => {
    router.push(`/blog?search=${encodeURIComponent(tag)}`);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSuccess(true);
      setNewsletterEmail('');
    }
  };

  // Find the single highest viewed post as featured, or the first post
  const featuredPost = posts.length > 0 
    ? [...posts].sort((a, b) => b.views - a.views)[0] 
    : null;

  // Trending posts are the top 3 by views (excluding featured if possible, or just top 3)
  const trendingPosts = [...posts]
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  // Recent posts are sorted by newest
  const recentPosts = featuredPost 
    ? posts.filter(p => p.id !== featuredPost.id).slice(0, 3) 
    : posts.slice(0, 3);

  const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);

  const pillars = [
    { 
      name: 'Technology', 
      count: posts.filter(p => p.category === 'Technology').length, 
      color: 'border-blue-500/10 text-blue-700 bg-blue-50/50 hover:bg-blue-50 hover:border-blue-500/30', 
      tagColor: 'bg-blue-100 text-blue-800 border-blue-200',
      desc: 'Next-gen web frameworks, high-concurrency Node.js microservices, TypeScript security, and edge-aligned databases.',
      highlights: ['React 19 & Next.js App Router', 'Cloud-Scale Infrastructure', 'Type-Safe Schema Architectures']
    },
    { 
      name: 'Design', 
      count: posts.filter(p => p.category === 'Design').length, 
      color: 'border-emerald-500/10 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 hover:border-emerald-500/30', 
      tagColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      desc: 'Impeccable typographic scales, extreme color restraint, asymmetric bento layout patterns, and modern visual spacing guidelines.',
      highlights: ['Swiss Design Constraints', 'Dynamic Micro-interactions', 'Systematic Dark Mode Craft']
    },
    { 
      name: 'Finance', 
      count: posts.filter(p => p.category === 'Finance').length, 
      color: 'border-amber-500/10 text-amber-700 bg-amber-50/50 hover:bg-amber-50 hover:border-amber-500/30', 
      tagColor: 'bg-amber-100 text-amber-800 border-amber-200',
      desc: 'Surgical pruning of recurring subscription services, building robust tax shelters, and creating minimalist wealth accumulators.',
      highlights: ['Subscription Auditing Systems', 'Minimalist Budgeting Routines', 'Long-Term Compound Frameworks']
    },
  ];

  const feedbackList = [
    {
      quote: "The visual clarity and typographical discipline of Chronicle makes reading technical whitepapers an absolute luxury. No popups, no distraction.",
      author: "Marcus Vane",
      role: "Principal Architect, Vellum Labs",
      rating: 5,
      avatar: "M"
    },
    {
      quote: "Most engineering blogs are cluttered with tracking elements and banners. Chronicle is a masterclass in editorial respect and modular layout.",
      author: "Clara Oster",
      role: "Lead UI Designer, Axiom Space",
      rating: 5,
      avatar: "C"
    },
    {
      quote: "I saved over $400/month in SaaS subscriptions simply by implementing the structural audits detailed in their Finance pillar posts.",
      author: "Siddharth Mehta",
      role: "VP of Product, FinTech Group",
      rating: 5,
      avatar: "S"
    }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#faf9f6] text-neutral-900 selection:bg-neutral-950 selection:text-white font-sans antialiased" id="homepage-root">
        <Navbar />



        {/* Premium Asymmetric Hero Section */}
        <header className="relative bg-white pt-16 pb-20 sm:pt-20 sm:pb-24 border-b border-neutral-200/60 overflow-hidden" id="homepage-hero">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              
              {/* Left Column: Headline and Interactive Search */}
              <div className="lg:col-span-7 space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="space-y-4"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3 py-1 text-[9px] font-mono font-bold text-white uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 text-amber-400" /> EDITION II • IMMUTABLE EDITORIAL
                  </span>
                  
                  <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-neutral-950 leading-[1.05]">
                    Where visual restraint <br />
                    meets <span className="text-neutral-400 font-serif italic font-medium">complex craft.</span>
                  </h1>
                  
                  <p className="max-w-xl text-neutral-500 text-sm sm:text-base leading-relaxed font-sans">
                    Chronicle is an independent full-stack journal and digital garden dedicated to next-generation software structures, minimalist typographical limits, and sound compound budgeting routines. Built with pure server-side intention.
                  </p>
                </motion.div>

                {/* Elegant Interactive Search Block */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="bg-[#faf9f6] border border-neutral-200 p-5 rounded-2xl shadow-sm space-y-4 max-w-xl"
                >
                  <p className="text-[10px] font-mono text-neutral-400 font-semibold uppercase tracking-wider">
                    SEARCH ARCHIVES DIRECTORY
                  </p>
                  <form onSubmit={handleSearchSubmit} className="flex gap-2">
                    <div className="relative w-full">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search className="h-4.5 w-4.5 text-neutral-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Type standard tags: React, Switzerland, Audit..."
                        className="block w-full rounded-xl border border-neutral-200/80 bg-white py-2.5 pl-9 pr-4 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none focus:ring-1 focus:ring-neutral-950 transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-neutral-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-neutral-800 transition-colors shrink-0"
                    >
                      Locate <ArrowRight className="h-3 w-3" />
                    </button>
                  </form>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[9px] font-mono text-neutral-400">POPULAR:</span>
                    {['React', 'Design', 'Finance', 'Web'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => handleQuickTagClick(tag)}
                        className="text-[9px] font-mono px-2.5 py-1 rounded-md bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900 transition-colors"
                      >
                        #{tag.toLowerCase()}
                      </button>
                    ))}
                  </div>
                </motion.div>


              </div>

              {/* Right Column: Featured Spotlight Bento Box */}
              <div className="lg:col-span-5">
                {featuredPost ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="group relative border border-neutral-200 bg-white rounded-3xl p-5 shadow-md hover:border-neutral-400 transition-all duration-300"
                  >
                    <div className="aspect-video w-full relative rounded-2xl overflow-hidden bg-neutral-100 mb-5">
                      <img
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/40 via-transparent to-transparent opacity-80" />
                      <div className="absolute top-4 left-4 flex gap-1.5">
                        <span className="rounded-full bg-neutral-950 text-white font-mono text-[9px] font-bold px-2.5 py-1 uppercase tracking-wider">
                          {featuredPost.category}
                        </span>
                        <span className="rounded-full bg-white text-neutral-900 border border-neutral-150 font-mono text-[9px] font-bold px-2.5 py-1 uppercase tracking-wider">
                          Editor&apos;s Choice
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-[10px] font-mono text-neutral-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(featuredPost.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {featuredPost.views} reads
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-neutral-900 font-semibold bg-[#faf9f6] px-1.5 py-0.5 rounded border border-neutral-200">
                          <Flame className="h-2.5 w-2.5 text-rose-500 fill-rose-500" /> Hot
                        </span>
                      </div>

                      <h2 className="font-display text-xl sm:text-2xl font-black text-neutral-950 hover:text-neutral-700 transition-colors leading-snug">
                        <Link href={`/blog/${featuredPost.id}`} className="hover:underline decoration-neutral-300">
                          {featuredPost.title}
                        </Link>
                      </h2>

                      <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed line-clamp-3">
                        {featuredPost.excerpt}
                      </p>

                      <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-neutral-950 text-white flex items-center justify-center font-display font-bold text-xs">
                            {featuredPost.authorName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-neutral-900 leading-none">{featuredPost.authorName}</p>
                            <p className="text-[9px] text-neutral-400 font-mono leading-none mt-1 capitalize">{featuredPost.authorRole}</p>
                          </div>
                        </div>

                        <Link
                          href={`/blog/${featuredPost.id}`}
                          className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-neutral-950 hover:text-neutral-500 transition-colors uppercase tracking-wider"
                        >
                          READ DOCUMENT <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-96 w-full rounded-3xl bg-neutral-100 animate-pulse border border-neutral-200" />
                )}
              </div>

            </div>
          </div>
          {/* Subtle custom grid pattern backdrops */}
          <div className="absolute top-0 right-0 left-0 bottom-0 bg-[linear-gradient(rgba(0,0,0,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,.02)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-50" />
        </header>

        {/* Modular Layout Core Content */}
        <main className="flex-grow mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-24" id="homepage-main">
          
          {/* Section 1: Bento-Style Trending Board */}
          <section className="space-y-8" id="trending-board">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-neutral-200 pb-4 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wide flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-neutral-500" /> HIGHEST ENGAGEMENT INDEX
                </span>
                <h3 className="font-display text-2xl font-black text-neutral-950">
                  Trending Chronicle Works
                </h3>
              </div>
              <Link href="/blog?sort=views" className="text-xs font-mono font-bold text-neutral-500 hover:text-neutral-900 transition-colors flex items-center gap-1">
                VIEW LEADERBOARD <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-44 bg-neutral-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : trendingPosts.length === 0 ? (
              <div className="text-center py-8 bg-white border border-dashed border-neutral-200 rounded-2xl">
                <p className="text-xs font-mono text-neutral-400">Queue is currently expanding</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {trendingPosts.map((post, idx) => (
                  <div 
                    key={post.id}
                    className="group relative border border-neutral-200/80 bg-white rounded-2xl p-6 hover:border-neutral-950 hover:shadow-sm transition-all duration-300"
                  >
                    {/* Index numeral */}
                    <div className="absolute top-5 right-6 text-4xl sm:text-5xl font-serif font-black text-neutral-100 group-hover:text-neutral-200 select-none pointer-events-none transition-colors">
                      0{idx + 1}
                    </div>

                    <div className="space-y-3 pr-8">
                      <span className="inline-block rounded-full bg-[#faf9f6] border border-neutral-150 px-2.5 py-0.5 text-[9px] font-mono font-bold text-neutral-600 uppercase">
                        {post.category}
                      </span>
                      
                      <h4 className="font-display font-bold text-base text-neutral-950 group-hover:text-neutral-700 transition-colors line-clamp-2 leading-snug">
                        <Link href={`/blog/${post.id}`}>
                          {post.title}
                        </Link>
                      </h4>

                      <p className="text-neutral-400 text-xs line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>

                      <div className="flex items-center gap-3 pt-3 text-[10px] font-mono text-neutral-400 border-t border-neutral-100">
                        <span className="font-bold text-neutral-800">{post.views} Views</span>
                        <span>•</span>
                        <span>{new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 2: Interactive Pillar Board */}
          <section className="space-y-8" id="pillars-board">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest block">
                OUR THEMATIC SPECIALTIES
              </span>
              <h3 className="font-display text-3xl font-black tracking-tight text-neutral-950">
                Browse Editorial Pillars
              </h3>
              <p className="text-neutral-500 text-xs sm:text-sm font-sans leading-relaxed">
                Chronicle focuses specifically on three core verticals. Discover well-organized whitepapers and strategies categorized meticulously below.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pillars.map((pillar) => (
                <div
                  key={pillar.name}
                  className={`group flex flex-col justify-between border rounded-3xl p-6 sm:p-8 bg-white transition-all duration-300 shadow-sm`}
                >
                  <div className="space-y-5">
                    <div className="flex justify-between items-baseline">
                      <div className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-mono font-bold uppercase ${pillar.tagColor}`}>
                        {pillar.name}
                      </div>
                      <span className="text-[11px] font-mono text-neutral-400">{pillar.count} Articles</span>
                    </div>

                    <p className="text-sm text-neutral-700 font-sans leading-relaxed">{pillar.desc}</p>
                    
                    <div className="space-y-2 pt-2">
                      <p className="text-[9px] font-mono font-bold text-neutral-400 uppercase tracking-wider">PRIMARY DISCOURSES:</p>
                      <ul className="space-y-1.5 text-[11px] font-mono text-neutral-500">
                        {pillar.highlights.map((h, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="h-1 w-1 bg-neutral-900 rounded-full" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <Link
                      href={`/blog?category=${pillar.name}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-neutral-950 group-hover:text-neutral-600 transition-colors"
                    >
                      EXPLORE DIRECTORY <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Recent Journal Entries List */}
          <section className="space-y-8" id="recent-works">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-neutral-200 pb-4 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wide flex items-center gap-1">
                  <Feather className="h-3.5 w-3.5 text-neutral-500" /> NEW RELEASES WEEKLY
                </span>
                <h3 className="font-display text-2xl font-black text-neutral-950">
                  Recent Journal Releases
                </h3>
              </div>
              <Link href="/blog" className="text-xs font-mono font-bold text-neutral-500 hover:text-neutral-900 transition-colors flex items-center gap-1">
                ALL ENTRIES DIRECTORY <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-80 bg-neutral-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : recentPosts.length === 0 ? (
              <div className="text-center py-12 bg-white border border-dashed border-neutral-200 rounded-2xl">
                <BookOpen className="h-8 w-8 text-neutral-300 mx-auto mb-2" />
                <p className="text-xs font-mono text-neutral-400">New volumes currently in drafting queues</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recentPosts.map((post) => {
                  const readTime = Math.max(1, Math.ceil((post.excerpt?.split(' ').length || 0) / 10));
                  return (
                    <article
                      key={post.id}
                      className="group flex flex-col justify-between border border-neutral-200/85 bg-white rounded-2xl overflow-hidden shadow-sm hover:border-neutral-900 hover:shadow-md transition-all duration-300"
                    >
                      <div>
                        {/* Cover Image Block */}
                        <div className="aspect-video w-full bg-neutral-100 relative overflow-hidden">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-3 left-3">
                            <span className="rounded-full bg-neutral-950 text-white px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider">
                              {post.category}
                            </span>
                          </div>
                        </div>

                        {/* Text and Description */}
                        <div className="p-5 sm:p-6 space-y-3">
                          <div className="flex items-center gap-3 text-[10px] font-mono text-neutral-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {post.views} views
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-neutral-500 bg-[#faf9f6] border border-neutral-150 px-1.5 py-0.2 rounded">
                              <Clock className="h-2.5 w-2.5" /> {readTime} min read
                            </span>
                          </div>

                          <h4 className="font-display font-bold text-lg text-neutral-950 group-hover:text-neutral-700 transition-colors line-clamp-2 leading-snug">
                            <Link href={`/blog/${post.id}`}>
                              {post.title}
                            </Link>
                          </h4>

                          <p className="text-neutral-400 text-xs leading-relaxed font-sans line-clamp-3">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>

                      {/* Footer Stats block */}
                      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-neutral-100/60 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-neutral-950 text-white flex items-center justify-center font-display font-semibold text-[10px]">
                            {post.authorName.charAt(0)}
                          </div>
                          <div>
                            <span className="block text-[9px] font-bold text-neutral-900 leading-none">{post.authorName}</span>
                            <span className="block text-[8px] text-neutral-400 font-mono leading-none mt-0.5 capitalize">{post.authorRole}</span>
                          </div>
                        </div>

                        <Link
                          href={`/blog/${post.id}`}
                          className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-neutral-950 hover:text-neutral-500 transition-colors uppercase tracking-wider"
                        >
                          READ <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 4: Interactive Testimonial & Review Board */}
          <section className="space-y-8 bg-white border border-neutral-200/80 p-8 sm:p-10 rounded-3xl shadow-sm relative overflow-hidden" id="feedback-showcase">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest block">
                PEER & READER APPROBATIONS
              </span>
              <h3 className="font-display text-2xl font-black text-neutral-950">
                Resonating Technical Trust
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Chronicle is designed specifically for discerning readers. Here is why software engineers and UI visualists love our operational constraint.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
              {feedbackList.map((feedback, i) => (
                <div key={i} className="bg-[#faf9f6] border border-neutral-200/60 p-6 rounded-2xl flex flex-col justify-between gap-5 relative">
                  <div className="space-y-3">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(feedback.rating)].map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-600 italic leading-relaxed font-sans">
                      &quot;{feedback.quote}&quot;
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2.5 pt-3 border-t border-neutral-200/40">
                    <div className="h-7 w-7 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-[10px] font-mono">
                      {feedback.avatar}
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold text-neutral-950 leading-none">{feedback.author}</h5>
                      <span className="text-[8px] text-neutral-400 font-mono leading-none mt-1 block">{feedback.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Soft decorative background dot */}
            <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-neutral-100 rounded-full blur-2xl opacity-50 pointer-events-none" />
          </section>

          {/* Section 5: Editorial Roadmap & Workflow System */}
          <section className="space-y-8" id="workflow-system">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest block">
                OPERATIONAL SECURITY FRAMEWORK
              </span>
              <h3 className="font-display text-2xl font-black tracking-tight text-neutral-950">
                Pristine Multi-Role Drafting Workflow
              </h3>
              <p className="text-neutral-500 text-xs sm:text-sm font-sans leading-relaxed">
                We believe that public articles must be fully structured. Chronicle enforces a rigorous pipeline to protect quality and verification.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              {[
                { step: '01', role: 'AUTHENTICATED USER', action: 'Create Account', desc: 'Secure register unlocks commenting capabilities, and permits users to review and read the entire index.' },
                { step: '02', role: 'AUTHOR / EDITOR', action: 'Draft Articles', desc: 'Saves drafted files in safe storage vaults. Unfinished articles cannot bypass standard filters.' },
                { step: '03', role: 'CHIEF EDITOR', action: 'Collaborative Queue', desc: 'Coordinates the proofreading board. Inspects draft schemas, content tone, and either approves or rejects.' },
                { step: '04', role: 'ADMINISTRATOR', action: 'Immutable Release', desc: 'Assures operational safety, oversees role elevations, and secures permanent audits.' }
              ].map((item, idx) => (
                <div key={idx} className="border border-neutral-200 bg-white rounded-2xl p-5 shadow-sm space-y-3 relative group hover:border-neutral-950 transition-colors">
                  <div className="text-3xl font-serif font-black text-neutral-200 group-hover:text-neutral-800 transition-colors">
                    {item.step}
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[8px] font-mono font-bold text-neutral-400 tracking-wider uppercase">{item.role}</span>
                    <h5 className="font-display font-extrabold text-xs text-neutral-950">{item.action}</h5>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed font-sans">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Newsletter Banner */}
          <section className="max-w-3xl mx-auto w-full" id="cta-newsletter-grids">
            {/* Newsletter Sign-up */}
            <div className="border border-neutral-200 bg-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-neutral-400 uppercase">
                  <Mail className="h-3 w-3 text-neutral-400" /> MONTHLY CHRONICLE RELEASES
                </span>
                <h3 className="font-display text-2xl font-black text-neutral-950 leading-tight">
                  Subscribe to editorial drops
                </h3>
                <p className="text-neutral-500 text-xs leading-relaxed max-w-sm">
                  We publish meticulous concepts every fortnight. Receive summarized guidelines on tech, design restraints, and budgeting tips. No fluff, ever.
                </p>
              </div>

              <div className="mt-8">
                {newsletterSuccess ? (
                  <div className="flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-3 text-xs text-green-700">
                    <CheckCircle2 className="h-4.5 w-4.5 text-green-500 shrink-0" />
                    <span>Welcome to Chronicle newsletter! Keep an eye on your inbox.</span>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="block w-full rounded-xl border border-neutral-250 bg-[#faf9f6] py-2 px-3.5 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-950 transition-colors"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-neutral-950 px-4 py-2 text-xs font-bold text-white hover:bg-neutral-800 transition-colors shrink-0"
                    >
                      Subscribe
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>

        </main>

        <Footer />
      </div>
  );
}

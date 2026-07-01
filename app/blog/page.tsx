'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { AuthProvider } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Post } from '@/lib/db';
import { Search, Eye, Calendar, BookOpen, Clock, SlidersHorizontal, ArrowUpDown, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function BlogLoadingState() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <div className="h-16 bg-white border-b border-neutral-200" />
      <div className="mx-auto max-w-7xl px-4 py-16 w-full space-y-10">
        <div className="h-12 bg-neutral-200 rounded-xl w-1/3 animate-pulse" />
        <div className="h-10 bg-neutral-200 rounded-lg w-full animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 bg-neutral-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

function BlogInnerPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States synced with searchParams on mount
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  useEffect(() => {
    // Sync states if parameters change in the URL
    const timer = setTimeout(() => {
      setSearch(searchParams.get('search') || '');
      setCategory(searchParams.get('category') || 'All');
      setSort(searchParams.get('sort') || 'newest');
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    async function fetchFilteredPosts() {
      setLoading(true);
      try {
        const url = `/api/posts?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category === 'All' ? '' : category)}&sort=${sort}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setPosts(data.posts || []);
        }
      } catch (e) {
        console.error('Failed to load posts:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchFilteredPosts();
  }, [search, category, sort]);

  const updateFilters = (newSearch: string, newCategory: string, newSort: string) => {
    const params = new URLSearchParams();
    if (newSearch) params.set('search', newSearch);
    if (newCategory && newCategory !== 'All') params.set('category', newCategory);
    if (newSort && newSort !== 'newest') params.set('sort', newSort);

    router.push(`/blog?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters(search, category, sort);
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setSort('newest');
    router.push('/blog');
  };

  const categories = ['All', 'Technology', 'Design', 'Finance'];

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50" id="blog-directory-root">
      <Navbar />

      {/* Directory header */}
      <header className="bg-white py-12 border-b border-neutral-200" id="blog-directory-header">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
              Articles Directory
            </h1>
            <p className="mt-2 text-sm text-neutral-500 font-sans leading-relaxed">
              Explore our catalog of structured software concepts, minimalist architectural design philosophies, and personal budget guides. Use filtering components to sort.
            </p>
          </div>

          {/* Search and Filters Segment */}
          <div className="flex flex-col gap-4 pt-2 border-t border-neutral-100 md:flex-row md:items-center md:justify-between">
            {/* Search input */}
            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md flex gap-2">
              <div className="relative w-full">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="h-4 w-4 text-neutral-400" />
                </div>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by keyword..."
                  className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-950"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white px-4 text-xs font-semibold"
              >
                Search
              </button>
            </form>

            {/* Sorting controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-xs text-neutral-400 font-mono">
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>SORT BY</span>
              </div>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  updateFilters(search, category, e.target.value);
                }}
                className="rounded-lg border border-neutral-200 bg-white py-1.5 px-3 text-xs font-semibold text-neutral-700 focus:outline-none focus:border-neutral-950"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="views">Most popular</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    updateFilters(search, cat, sort);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all shrink-0 ${
                    category === cat
                      ? 'bg-neutral-950 text-white shadow-sm'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {(search || category !== 'All' || sort !== 'newest') && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-xs font-mono font-bold text-red-600 hover:text-red-800 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                RESET FILTERS
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Catalog Grid */}
      <main className="flex-grow mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" id="blog-directory-main">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="animate-pulse space-y-4 border border-neutral-200 bg-white rounded-xl p-5">
                <div className="bg-neutral-200 h-44 w-full rounded-lg" />
                <div className="h-4 bg-neutral-200 rounded w-1/4" />
                <div className="h-6 bg-neutral-200 rounded w-4/5" />
                <div className="h-4 bg-neutral-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-neutral-200 bg-white rounded-2xl max-w-md mx-auto shadow-sm">
            <BookOpen className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
            <h3 className="font-display text-lg font-bold text-neutral-900">No Articles Found</h3>
            <p className="mt-1 text-xs text-neutral-400 font-mono leading-relaxed px-6">
              No published works fit your parameters. Try typing another keyword, choosing &apos;All&apos; categories, or clearing filters.
            </p>
            <div className="mt-6">
              <button
                onClick={clearFilters}
                className="rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 transition-colors"
              >
                Clear All Parameters
              </button>
            </div>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {posts.map((post) => (
              <motion.article
                layout
                key={post.id}
                className="group flex flex-col justify-between border border-neutral-200 bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div>
                  {/* Image header */}
                  <div className="aspect-video w-full bg-neutral-100 relative overflow-hidden">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="object-cover w-full h-full group-hover:scale-102 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="rounded-full bg-white/95 border border-neutral-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-800 uppercase tracking-wider">
                        {post.category}
                      </span>
                    </div>
                  </div>

                  {/* Body textual */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-3 text-[10px] font-mono text-neutral-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {post.views} views
                      </span>
                    </div>

                    <h2 className="font-display font-bold text-lg text-neutral-900 group-hover:text-neutral-700 transition-colors line-clamp-2 leading-tight">
                      <Link href={`/blog/${post.id}`}>
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-xs text-neutral-500 leading-relaxed font-sans line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                {/* Card footer */}
                <div className="px-5 pb-5 pt-3 border-t border-neutral-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-neutral-100 text-neutral-800 flex items-center justify-center font-display font-semibold text-[10px]">
                      {post.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-neutral-800 leading-none">{post.authorName}</p>
                      <p className="text-[9px] text-neutral-400 font-mono leading-none capitalize mt-0.5">{post.authorRole}</p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${post.id}`}
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-neutral-900 hover:text-neutral-600 transition-colors"
                  >
                    READ PIECE <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogLoadingState />}>
      <BlogInnerPage />
    </Suspense>
  );
}

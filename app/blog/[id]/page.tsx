'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Post, Comment } from '@/lib/db';
import { ArrowLeft, Heart, Eye, Calendar, Clock, MessageSquare, Trash2, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Custom lightweight Markdown Renderer to prevent external package compilation locks
function SimpleMarkdown({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split('\n');
  let inList = false;
  let listItems: string[] = [];
  const renderedElements: React.ReactNode[] = [];
  let keyCounter = 0;

  const flushList = () => {
    if (listItems.length > 0) {
      renderedElements.push(
        <ul key={`list-${keyCounter++}`} className="list-disc pl-6 my-4 space-y-1 text-neutral-700">
          {listItems.map((item, idx) => (
            <li key={idx} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(item) }} />
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const parseInlineMarkdown = (str: string) => {
    return str
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-neutral-100 text-neutral-900 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>');
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Headers
    if (line.startsWith('## ')) {
      flushList();
      renderedElements.push(
        <h2 key={keyCounter++} className="font-display text-2xl font-bold text-neutral-950 mt-8 mb-4 tracking-tight border-b border-neutral-100 pb-1">
          {line.replace('## ', '')}
        </h2>
      );
    } else if (line.startsWith('### ')) {
      flushList();
      renderedElements.push(
        <h3 key={keyCounter++} className="font-display text-xl font-bold text-neutral-900 mt-6 mb-3 tracking-tight">
          {line.replace('### ', '')}
        </h3>
      );
    } 
    // Lists
    else if (line.startsWith('* ') || line.startsWith('- ')) {
      inList = true;
      listItems.push(line.substring(2));
    } 
    // Code blocks
    else if (line.startsWith('```')) {
      flushList();
      let codeContent = '';
      i++; // skip standard backticks line
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeContent += lines[i] + '\n';
        i++;
      }
      renderedElements.push(
        <pre key={keyCounter++} className="bg-neutral-900 text-neutral-100 p-4 rounded-xl font-mono text-xs overflow-x-auto my-5 border border-neutral-800 shadow-inner">
          <code>{codeContent.trim()}</code>
        </pre>
      );
    } 
    // Empty line
    else if (line === '') {
      flushList();
    } 
    // Standard paragraph
    else {
      flushList();
      renderedElements.push(
        <p
          key={keyCounter++}
          className="text-neutral-700 font-sans text-base leading-relaxed my-4"
          dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(line) }}
        />
      );
    }
  }

  // Flush any remaining list items
  flushList();

  return <div className="markdown-body text-neutral-800 leading-relaxed font-sans">{renderedElements}</div>;
}

function PostDetailInner({ postId }: { postId: string }) {
  const router = useRouter();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  // Load Post details (with view increment)
  useEffect(() => {
    async function loadPostData() {
      try {
        const res = await fetch(`/api/posts/${postId}?view=true`);
        if (res.ok) {
          const data = await res.json();
          setPost(data.post);
          setLikesCount(data.post.likes?.length || 0);
          if (user && data.post.likes?.includes(user.id)) {
            setLiked(true);
          }
        } else {
          setError('We could not locate this article. It might have been deleted or archived.');
        }
      } catch (e) {
        console.error('Failed to load blog:', e);
        setError('A network error occurred. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    }
    loadPostData();
  }, [postId, user]);

  // Load Comments
  useEffect(() => {
    async function loadComments() {
      try {
        const res = await fetch(`/api/posts/${postId}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments(data.comments || []);
        }
      } catch (e) {
        console.error('Failed to load comments:', e);
      } finally {
        setCommentsLoading(false);
      }
    }
    loadComments();
  }, [postId]);

  // Sync like state when user details become available
  useEffect(() => {
    if (post && user) {
      const timer = setTimeout(() => {
        setLiked(post.likes?.includes(user.id) || false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [post, user]);

  const handleLikeToggle = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    const action = liked ? 'unlike' : 'like';
    // Optimistic UI update
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);

    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ likeAction: action }),
      });
      if (!res.ok) {
        // Rollback on failure
        setLiked(liked);
        setLikesCount(prev => liked ? prev + 1 : prev - 1);
      }
    } catch (e) {
      console.error('Like request failed:', e);
      setLiked(liked);
      setLikesCount(prev => liked ? prev + 1 : prev - 1);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;

    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        // Insert new comment at top
        setComments(prev => [data.comment, ...prev]);
        setCommentText('');
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to submit comment.');
      }
    } catch (err) {
      console.error('Comment submit error:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCommentDelete = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });
      if (res.ok) {
        setComments(prev => prev.filter(c => c.id !== commentId));
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to delete comment.');
      }
    } catch (err) {
      console.error('Comment delete error:', err);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 space-y-6">
        <div className="h-6 bg-neutral-200 rounded w-1/4 animate-pulse" />
        <div className="h-10 bg-neutral-200 rounded-lg w-5/6 animate-pulse" />
        <div className="h-4 bg-neutral-200 rounded w-1/3 animate-pulse" />
        <div className="bg-neutral-200 h-64 w-full rounded-xl animate-pulse" />
        <div className="space-y-2">
          <div className="h-4 bg-neutral-200 rounded w-full animate-pulse" />
          <div className="h-4 bg-neutral-200 rounded w-full animate-pulse" />
          <div className="h-4 bg-neutral-200 rounded w-5/6 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-neutral-900">Article Missing</h2>
        <p className="text-sm text-neutral-500 font-sans leading-relaxed">{error || 'The requested article could not be loaded.'}</p>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-mono font-bold text-white hover:bg-neutral-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> RETURN TO DIRECTORY
        </Link>
      </div>
    );
  }

  const isStaff = user && ['admin', 'editor-in-chief'].includes(user.role);

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50" id={`post-detail-${post.id}`}>
      <Navbar />

      <main className="flex-grow mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10" id="article-detail-main">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> ALL JOURNAL ENTRIES
          </Link>
        </div>

        {/* Article Metadata */}
        <article className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm p-6 sm:p-10 space-y-8">
          <header className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-neutral-100 border border-neutral-200 px-3 py-1 font-mono text-xs font-semibold text-neutral-800 uppercase tracking-wide">
                {post.category}
              </span>
              {post.status !== 'published' && (
                <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 uppercase">
                  {post.status} DRAFT
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-neutral-950 tracking-tight leading-none">
              {post.title}
            </h1>

            {/* Author info & read counts */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-neutral-100 text-xs text-neutral-400 font-mono">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-neutral-900 text-white flex items-center justify-center font-display font-bold text-sm uppercase">
                  {post.authorName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900 leading-tight">{post.authorName}</p>
                  <p className="text-[10px] text-neutral-400 leading-none capitalize mt-0.5">{post.authorRole}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {post.views} reads
                </span>
              </div>
            </div>
          </header>

          {/* Cover Photo */}
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-neutral-100 border border-neutral-100">
            <img
              src={post.coverImage}
              alt={post.title}
              className="object-cover w-full h-full"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Markdown Content */}
          <SimpleMarkdown text={post.content} />

          {/* Likes Footer Action */}
          <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
                liked
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${liked ? 'fill-rose-500 stroke-rose-500' : ''}`} />
              <span>{liked ? 'Liked Article' : 'Like Article'}</span>
              <span className="font-mono text-xs border-l border-current pl-2 ml-1">
                {likesCount}
              </span>
            </button>

            <span className="text-xs text-neutral-400 font-mono">
              Saved locally • Chronicle Secure Auth
            </span>
          </div>
        </article>

        {/* Comment Section Board */}
        <section className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-8" id="article-comments">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-4">
            <MessageSquare className="h-5 w-5 text-neutral-500" />
            <h3 className="font-display text-xl font-bold tracking-tight text-neutral-900">
              Reader Discussion ({comments.length})
            </h3>
          </div>

          {/* Write Comment Form */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="space-y-3">
              <div className="text-xs text-neutral-400 font-mono">
                Commenting as <span className="font-semibold text-neutral-800">{user.name}</span>
              </div>
              <textarea
                required
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share your thoughts or technical feedback..."
                className="block w-full rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-950"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div className="border border-neutral-150 rounded-xl bg-neutral-50/50 p-5 text-center space-y-2">
              <p className="text-sm text-neutral-500 font-sans">
                You must be authenticated to write comments or like articles.
              </p>
              <Link
                href="/auth?tab=signin"
                className="inline-flex rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white px-4 py-2 text-xs font-semibold"
              >
                Sign In to Account
              </Link>
            </div>
          )}

          {/* Comments List */}
          {commentsLoading ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2].map(i => (
                <div key={i} className="h-16 bg-neutral-100 rounded-lg" />
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-6 text-neutral-400 font-mono text-xs">
              No comments posted yet. Be the first to initiate the discussion!
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map((comment) => {
                const canDelete = user && (user.id === comment.userId || isStaff);
                return (
                  <div key={comment.id} className="flex gap-4 p-4 border border-neutral-100 bg-neutral-50/20 rounded-xl">
                    <div className="h-8 w-8 rounded-full bg-neutral-100 text-neutral-800 flex items-center justify-center font-display font-semibold text-xs shrink-0">
                      {comment.userName.charAt(0)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-neutral-900">{comment.userName}</span>
                          <span className="text-[10px] text-neutral-400 font-mono ml-2">
                            {new Date(comment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        {canDelete && (
                          <button
                            onClick={() => handleCommentDelete(comment.id)}
                            className="rounded p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete Comment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-neutral-600 font-sans leading-relaxed whitespace-pre-line">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}

export default function PostDetailPage({ params }: { params: React.ComponentProps<any>['params'] }) {
  // Safe unwrap for dynamic route params
  const [postId, setPostId] = useState<string | null>(null);

  useEffect(() => {
    async function resolveParams() {
      const resolved = await params;
      if (resolved && resolved.id) {
        setPostId(resolved.id);
      }
    }
    resolveParams();
  }, [params]);

  if (!postId) {
    return (
      <div className="flex min-h-screen flex-col bg-neutral-50">
        <div className="h-16 bg-white border-b border-neutral-200" />
        <div className="mx-auto max-w-3xl px-4 py-16 w-full space-y-6">
          <div className="h-10 bg-neutral-200 rounded w-1/3 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <PostDetailInner postId={postId} />
  );
}

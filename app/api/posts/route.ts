import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb, logAction, Post, UserRole } from '@/lib/db';
import { getSession } from '@/lib/session';

// Helper to generate a slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const authorId = searchParams.get('authorId') || '';
    const statusQuery = searchParams.get('status') || '';
    const sortBy = searchParams.get('sort') || 'newest'; // newest, oldest, views
    const isDashboard = searchParams.get('dashboard') === 'true';

    const session = getSession(req);
    const db = getDb();

    let posts = [...db.posts];

    // Access control for visibility
    if (isDashboard && session) {
      const role = session.role as UserRole;
      if (role === 'admin' || role === 'editor-in-chief') {
        // Can view all posts, optionally filtered by status
        if (statusQuery) {
          posts = posts.filter((p) => p.status === statusQuery);
        }
      } else if (role === 'editor') {
        // Editors can view all published posts, plus ALL of their own posts (drafts, pending, etc.)
        posts = posts.filter((p) => p.status === 'published' || p.authorId === session.userId);
        if (statusQuery) {
          posts = posts.filter((p) => p.status === statusQuery);
        }
      } else {
        // Standard user can only view published posts
        posts = posts.filter((p) => p.status === 'published');
      }
    } else {
      // Public view: strictly published posts only
      posts = posts.filter((p) => p.status === 'published');
    }

    // Filter by search query
    if (search) {
      const q = search.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Filter by category
    if (category && category !== 'All') {
      posts = posts.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by author
    if (authorId) {
      posts = posts.filter((p) => p.authorId === authorId);
    }

    // Sorting
    if (sortBy === 'newest') {
      posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'oldest') {
      posts.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === 'views') {
      posts.sort((a, b) => b.views - a.views);
    }

    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Fetch posts API error:', error);
    return NextResponse.json({ error: 'Failed to fetch blog posts.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const role = session.role as UserRole;
    if (!['editor', 'editor-in-chief', 'admin'].includes(role)) {
      return NextResponse.json({ error: 'Forbidden: You do not have authoring permissions.' }, { status: 403 });
    }

    const { title, excerpt, content, coverImage, category, submitAction } = await req.json();

    if (!title || !content || !category) {
      return NextResponse.json({ error: 'Title, content, and category are required.' }, { status: 400 });
    }

    const db = getDb();

    // Generate unique slug
    let slug = generateSlug(title);
    let originalSlug = slug;
    let counter = 1;
    while (db.posts.some((p) => p.slug === slug)) {
      slug = `${originalSlug}-${counter}`;
      counter++;
    }

    // Determine initial status based on action & role
    // "submitAction" can be 'draft' or 'review' or 'publish'
    let status: 'draft' | 'pending' | 'published' = 'draft';

    if (submitAction === 'draft') {
      status = 'draft';
    } else if (submitAction === 'review') {
      status = 'pending';
    } else if (submitAction === 'publish') {
      // Editors submit for review, chiefs & admins can publish directly
      if (role === 'editor') {
        status = 'pending';
      } else {
        status = 'published';
      }
    }

    const newPost: Post = {
      id: `post-${Date.now()}`,
      title: title.trim(),
      slug,
      excerpt: excerpt ? excerpt.trim() : (content.substring(0, 160) + '...'),
      content: content,
      coverImage: coverImage || `https://picsum.photos/seed/${category.toLowerCase() || 'default'}/800/450`,
      category: category.trim(),
      authorId: session.userId,
      authorName: session.name,
      authorRole: role,
      status,
      views: 0,
      likes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.posts.unshift(newPost);
    saveDb(db);

    logAction(
      session.userId,
      'Post Created',
      `Created post "${newPost.title}" with status "${status}".`
    );

    return NextResponse.json({
      post: newPost,
      message: status === 'pending'
        ? 'Post submitted for review.'
        : status === 'published'
        ? 'Post published successfully.'
        : 'Post saved as draft.',
    });
  } catch (error) {
    console.error('Create post API error:', error);
    return NextResponse.json({ error: 'Failed to create blog post.' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb, logAction, Post, UserRole } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const incrementView = searchParams.get('view') === 'true';

    const db = getDb();
    // Support lookup by ID or slug
    const postIndex = db.posts.findIndex((p) => p.id === id || p.slug === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    const post = db.posts[postIndex];
    const session = getSession(req);

    // Visibility restriction
    if (post.status !== 'published') {
      if (!session) {
        return NextResponse.json({ error: 'Unauthorized: Draft content.' }, { status: 401 });
      }
      const role = session.role as UserRole;
      if (role !== 'admin' && role !== 'editor-in-chief' && post.authorId !== session.userId) {
        return NextResponse.json({ error: 'Forbidden: You cannot view this draft.' }, { status: 403 });
      }
    }

    // Increment views if requested
    if (incrementView && post.status === 'published') {
      db.posts[postIndex].views += 1;
      saveDb(db);
    }

    return NextResponse.json({ post: db.posts[postIndex] });
  } catch (error) {
    console.error('Fetch single post error:', error);
    return NextResponse.json({ error: 'Failed to retrieve blog post.' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = getSession(req);

    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const db = getDb();
    const postIndex = db.posts.findIndex((p) => p.id === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    const post = db.posts[postIndex];
    const role = session.role as UserRole;

    // Permissions check
    const isAuthor = post.authorId === session.userId;
    const isStaff = ['admin', 'editor-in-chief'].includes(role);

    if (!isAuthor && !isStaff) {
      return NextResponse.json({ error: 'Forbidden: You cannot edit this post.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      excerpt,
      content,
      coverImage,
      category,
      status, // 'draft', 'pending', 'published', 'rejected'
      rejectionReason,
      likeAction, // 'like' or 'unlike'
    } = body;

    // Handle Likes separately (allowed for any logged in user!)
    if (likeAction) {
      const currentLikes = post.likes || [];
      if (likeAction === 'like') {
        if (!currentLikes.includes(session.userId)) {
          db.posts[postIndex].likes = [...currentLikes, session.userId];
        }
      } else if (likeAction === 'unlike') {
        db.posts[postIndex].likes = currentLikes.filter((uid) => uid !== session.userId);
      }
      saveDb(db);
      return NextResponse.json({ post: db.posts[postIndex], message: 'Likes updated.' });
    }

    // Normal Post Update
    // Validation
    if (title !== undefined && !title) {
      return NextResponse.json({ error: 'Title cannot be empty.' }, { status: 400 });
    }

    // Editors can only update their own posts, and if they change status they must submit for review
    if (!isStaff && isAuthor) {
      if (title !== undefined) post.title = title;
      if (excerpt !== undefined) post.excerpt = excerpt;
      if (content !== undefined) post.content = content;
      if (coverImage !== undefined) post.coverImage = coverImage;
      if (category !== undefined) post.category = category;

      // Update status
      if (status === 'pending') {
        post.status = 'pending';
        post.rejectionReason = undefined;
      } else if (status === 'draft') {
        post.status = 'draft';
      }
    }

    // Chiefs and Admins have unrestricted updates, including reviews and rejections
    if (isStaff) {
      if (title !== undefined) post.title = title;
      if (excerpt !== undefined) post.excerpt = excerpt;
      if (content !== undefined) post.content = content;
      if (coverImage !== undefined) post.coverImage = coverImage;
      if (category !== undefined) post.category = category;

      if (status !== undefined) {
        post.status = status;
        if (status === 'rejected') {
          post.rejectionReason = rejectionReason || 'No feedback provided.';
        } else {
          post.rejectionReason = undefined;
        }
      }
    }

    post.updatedAt = new Date().toISOString();
    db.posts[postIndex] = post;
    saveDb(db);

    logAction(
      session.userId,
      'Post Updated',
      `Updated post "${post.title}" (Status: ${post.status}).`
    );

    return NextResponse.json({
      post,
      message: 'Post updated successfully.',
    });
  } catch (error) {
    console.error('Update post error:', error);
    return NextResponse.json({ error: 'Failed to update post.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = getSession(req);

    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const db = getDb();
    const postIndex = db.posts.findIndex((p) => p.id === id);

    if (postIndex === -1) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    const post = db.posts[postIndex];
    const role = session.role as UserRole;

    const isAuthor = post.authorId === session.userId;
    const isStaff = ['admin', 'editor-in-chief'].includes(role);

    // Editors can only delete their own drafts or rejected posts
    if (!isStaff) {
      if (!isAuthor) {
        return NextResponse.json({ error: 'Forbidden: You cannot delete this post.' }, { status: 403 });
      }
      if (post.status === 'published' || post.status === 'pending') {
        return NextResponse.json({ error: 'Forbidden: You can only delete drafts or rejected posts.' }, { status: 403 });
      }
    }

    // Delete post
    const title = post.title;
    db.posts.splice(postIndex, 1);

    // Also delete any comments linked to this post
    db.comments = db.comments.filter((c) => c.postId !== id);

    saveDb(db);

    logAction(session.userId, 'Post Deleted', `Deleted post "${title}".`);

    return NextResponse.json({ message: 'Post and associated comments deleted successfully.' });
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json({ error: 'Failed to delete post.' }, { status: 500 });
  }
}

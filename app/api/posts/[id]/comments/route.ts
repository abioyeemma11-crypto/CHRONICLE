import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb, logAction, Comment } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // post id
    const db = getDb();

    // Fetch comments for this post, sorted newest first
    const comments = db.comments
      .filter((c) => c.postId === id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Fetch comments error:', error);
    return NextResponse.json({ error: 'Failed to load comments.' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // post id
    const session = getSession(req);

    if (!session) {
      return NextResponse.json({ error: 'Authentication required to post comments.' }, { status: 401 });
    }

    const { content } = await req.json();

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Comment content cannot be empty.' }, { status: 400 });
    }

    const db = getDb();
    // Verify the post exists and is published (or viewable)
    const post = db.posts.find((p) => p.id === id);
    if (!post) {
      return NextResponse.json({ error: 'Associated blog post not found.' }, { status: 404 });
    }

    const newComment: Comment = {
      id: `com-${Date.now()}`,
      postId: id,
      userId: session.userId,
      userName: session.name,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    db.comments.push(newComment);
    saveDb(db);

    logAction(
      session.userId,
      'Comment Created',
      `Added comment to post "${post.title}".`
    );

    return NextResponse.json({
      comment: newComment,
      message: 'Comment posted successfully.',
    });
  } catch (error) {
    console.error('Create comment error:', error);
    return NextResponse.json({ error: 'Failed to post comment.' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const db = getDb();
    const { searchParams } = new URL(req.url);
    const userIdQuery = searchParams.get('userId');

    let comments = [...db.comments];

    if (session.role === 'admin') {
      if (userIdQuery) {
        comments = comments.filter((c) => c.userId === userIdQuery);
      }
    } else {
      // Regular users and editors can only see their own comments in this list
      comments = comments.filter((c) => c.userId === session.userId);
    }

    // Sort by newest first
    comments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Merge post title for rendering convenience
    const commentsWithPostDetails = comments.map((comment) => {
      const post = db.posts.find((p) => p.id === comment.postId);
      return {
        ...comment,
        postTitle: post ? post.title : 'Deleted Article',
        postSlug: post ? post.slug : '#',
      };
    });

    return NextResponse.json({ comments: commentsWithPostDetails });
  } catch (error) {
    console.error('Fetch comments activity error:', error);
    return NextResponse.json({ error: 'Failed to load comments.' }, { status: 500 });
  }
}

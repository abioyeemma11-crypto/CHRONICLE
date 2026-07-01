import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession, verifyRole } from '@/lib/session';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin', 'editor-in-chief', 'editor'])) {
      return NextResponse.json({ error: 'Unauthorized: Staff access required.' }, { status: 403 });
    }

    const db = getDb();

    // Aggregates
    const totalUsers = db.users.length;
    const totalPosts = db.posts.length;
    const totalComments = db.comments.length;
    const totalMessages = db.contactMessages.length;

    const postsByStatus = {
      draft: db.posts.filter((p) => p.status === 'draft').length,
      pending: db.posts.filter((p) => p.status === 'pending').length,
      published: db.posts.filter((p) => p.status === 'published').length,
      rejected: db.posts.filter((p) => p.status === 'rejected').length,
    };

    const unreadMessages = db.contactMessages.filter((m) => !m.read).length;
    const totalViews = db.posts.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalLikes = db.posts.reduce((sum, p) => sum + (p.likes ? p.likes.length : 0), 0);

    // Categories Distribution
    const categoryCounts: Record<string, number> = {};
    db.posts.forEach((p) => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });
    const categoriesData = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Author post counts (excluding User who can't publish)
    const authorStats: Record<string, { name: string; count: number; role: string }> = {};
    db.posts.forEach((p) => {
      if (!authorStats[p.authorId]) {
        authorStats[p.authorId] = { name: p.authorName, count: 0, role: p.authorRole };
      }
      authorStats[p.authorId].count += 1;
    });
    const authorsData = Object.values(authorStats);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalPosts,
        totalComments,
        totalMessages,
        postsByStatus,
        unreadMessages,
        totalViews,
        totalLikes,
        categoriesData,
        authorsData,
      },
    });
  } catch (error) {
    console.error('Fetch analytics error:', error);
    return NextResponse.json({ error: 'Failed to retrieve analytics.' }, { status: 500 });
  }
}

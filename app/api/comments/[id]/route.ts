import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb, logAction, UserRole } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // comment id
    const session = getSession(req);

    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const db = getDb();
    const commentIndex = db.comments.findIndex((c) => c.id === id);

    if (commentIndex === -1) {
      return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
    }

    const comment = db.comments[commentIndex];
    const role = session.role as UserRole;

    const isCommentAuthor = comment.userId === session.userId;
    const isStaff = ['admin', 'editor-in-chief'].includes(role);

    if (!isCommentAuthor && !isStaff) {
      return NextResponse.json({ error: 'Forbidden: You cannot delete this comment.' }, { status: 403 });
    }

    // Perform deletion
    db.comments.splice(commentIndex, 1);
    saveDb(db);

    logAction(
      session.userId,
      'Comment Deleted',
      `Deleted comment from user "${comment.userName}".`
    );

    return NextResponse.json({ message: 'Comment deleted successfully.' });
  } catch (error) {
    console.error('Delete comment API error:', error);
    return NextResponse.json({ error: 'Failed to delete comment.' }, { status: 500 });
  }
}

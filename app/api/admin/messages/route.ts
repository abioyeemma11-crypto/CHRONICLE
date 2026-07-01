import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb, logAction } from '@/lib/db';
import { getSession, verifyRole } from '@/lib/session';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin', 'editor-in-chief'])) {
      return NextResponse.json({ error: 'Unauthorized: Staff access required.' }, { status: 403 });
    }

    const db = getDb();
    return NextResponse.json({ messages: db.contactMessages });
  } catch (error) {
    console.error('Fetch messages error:', error);
    return NextResponse.json({ error: 'Failed to retrieve messages.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin', 'editor-in-chief'])) {
      return NextResponse.json({ error: 'Unauthorized: Staff access required.' }, { status: 403 });
    }

    const { messageId, read } = await req.json();

    if (!messageId) {
      return NextResponse.json({ error: 'Message ID is required.' }, { status: 400 });
    }

    const db = getDb();
    const msgIndex = db.contactMessages.findIndex((m) => m.id === messageId);

    if (msgIndex === -1) {
      return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
    }

    db.contactMessages[msgIndex].read = read !== undefined ? read : true;
    saveDb(db);

    logAction(
      session!.userId,
      'Message Updated',
      `Marked contact message from "${db.contactMessages[msgIndex].name}" as ${read ? 'read' : 'unread'}.`
    );

    return NextResponse.json({ message: 'Message updated successfully.' });
  } catch (error) {
    console.error('Update message error:', error);
    return NextResponse.json({ error: 'Failed to update message.' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession, verifyRole } from '@/lib/session';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const db = getDb();
    return NextResponse.json({ logs: db.auditLogs });
  } catch (error) {
    console.error('Fetch logs error:', error);
    return NextResponse.json({ error: 'Failed to retrieve logs.' }, { status: 500 });
  }
}

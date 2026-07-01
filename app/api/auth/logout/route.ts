import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, getSession } from '@/lib/session';
import { logAction } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = getSession(req);
    const response = NextResponse.json({ message: 'Logged out successfully.' });

    if (session) {
      logAction(session.userId, 'User Logout', 'Logged out of session.');
    }

    clearSessionCookie(response);
    return response;
  } catch (error) {
    console.error('Logout API error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during logout.' }, { status: 500 });
  }
}

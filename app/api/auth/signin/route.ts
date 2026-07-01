import { NextRequest, NextResponse } from 'next/server';
import { getDb, hashPassword, logAction } from '@/lib/db';
import { setSessionCookie } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const db = getDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const hashed = hashPassword(password);
    if (user.passwordHash !== hashed) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: 'Sign in successful.',
    });

    setSessionCookie(response, user);
    logAction(user.id, 'User Login', `Successfully logged in from IP (session established).`);

    return response;
  } catch (error) {
    console.error('Sign in API error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during sign in.' }, { status: 500 });
  }
}

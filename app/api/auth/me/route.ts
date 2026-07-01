import { NextRequest, NextResponse } from 'next/server';
import { getSession, setSessionCookie } from '@/lib/session';
import { getDb, saveDb, hashPassword, logAction } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);

    if (!session) {
      return NextResponse.json({ user: null });
    }

    const db = getDb();
    const user = db.users.find((u) => u.id === session.userId);

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json({ error: 'Failed to verify session' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = getSession(req);

    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const db = getDb();
    const userIndex = db.users.findIndex((u) => u.id === session.userId);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const user = db.users[userIndex];
    const { name, email, currentPassword, newPassword } = await req.json();

    if (name) {
      user.name = name.trim();
    }

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      if (normalizedEmail !== user.email.toLowerCase()) {
        const emailTaken = db.users.some((u) => u.id !== user.id && u.email.toLowerCase() === normalizedEmail);
        if (emailTaken) {
          return NextResponse.json({ error: 'Email address is already taken' }, { status: 400 });
        }
        user.email = normalizedEmail;
      }
    }

    if (currentPassword && newPassword) {
      if (hashPassword(currentPassword) !== user.passwordHash) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters long' }, { status: 400 });
      }
      user.passwordHash = hashPassword(newPassword);
    }

    db.users[userIndex] = user;
    saveDb(db);

    logAction(user.id, 'Profile Updated', 'Successfully modified profile information.');

    const response = NextResponse.json({
      message: 'Profile updated successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      }
    });

    // Update session cookie with updated name/email
    setSessionCookie(response, user);

    return response;
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during update.' }, { status: 500 });
  }
}


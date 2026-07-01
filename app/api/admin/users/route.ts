import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb, logAction, UserRole, hashPassword } from '@/lib/db';
import { getSession, verifyRole } from '@/lib/session';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const db = getDb();
    // Return all users, omitting the password hashes
    const users = db.users.map(({ passwordHash, ...safeUser }) => safeUser);

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Fetch users error:', error);
    return NextResponse.json({ error: 'Failed to fetch users.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const { userId, role } = await req.json();

    if (!userId || !role) {
      return NextResponse.json({ error: 'User ID and role are required.' }, { status: 400 });
    }

    const allowedRoles: UserRole[] = ['user', 'editor', 'editor-in-chief', 'admin'];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: 'Invalid role selection.' }, { status: 400 });
    }

    const db = getDb();
    const userIndex = db.users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const targetUser = db.users[userIndex];

    // Safety guard: prevent self-demotion
    if (targetUser.id === session!.userId && role !== 'admin') {
      return NextResponse.json({ error: 'Safety Guard: You cannot demote yourself from Admin.' }, { status: 400 });
    }

    const previousRole = targetUser.role;
    db.users[userIndex].role = role;
    saveDb(db);

    logAction(
      session!.userId,
      'User Role Modified',
      `Changed role of "${targetUser.name}" (${targetUser.email}) from "${previousRole}" to "${role}".`
    );

    return NextResponse.json({
      message: `Role for ${targetUser.name} updated to ${role} successfully.`,
    });
  } catch (error) {
    console.error('Update user role error:', error);
    return NextResponse.json({ error: 'Failed to update user role.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required.' }, { status: 400 });
    }

    const db = getDb();
    const userIndex = db.users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const targetUser = db.users[userIndex];

    // Safety guard: prevent self-deletion
    if (targetUser.id === session!.userId) {
      return NextResponse.json({ error: 'Safety Guard: You cannot delete your own admin account.' }, { status: 400 });
    }

    // Perform deletion
    db.users.splice(userIndex, 1);
    saveDb(db);

    logAction(
      session!.userId,
      'User Account Deleted',
      `Deleted user account "${targetUser.name}" (${targetUser.email}).`
    );

    return NextResponse.json({ message: `Account for ${targetUser.name} deleted successfully.` });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json({ error: 'Failed to delete user account.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'All fields (name, email, password, role) are required.' }, { status: 400 });
    }

    const allowedRoles: UserRole[] = ['user', 'editor', 'editor-in-chief', 'admin'];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: 'Invalid role selection.' }, { status: 400 });
    }

    const db = getDb();
    
    // Check if email already exists
    const emailExists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return NextResponse.json({ error: 'An account with this email address already exists.' }, { status: 400 });
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: role as UserRole,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDb(db);

    logAction(
      session!.userId,
      'User Account Created',
      `Created new user "${name}" (${email}) with role "${role}".`
    );

    return NextResponse.json({
      message: `Account for ${name} created successfully.`,
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
    });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json({ error: 'Failed to create user account.' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getDb, User } from './db';

const SESSION_COOKIE_NAME = 'blog_session';

export interface SessionData {
  userId: string;
  name: string;
  email: string;
  role: string;
}

// Simple Base64 + Token signature or representation for preview
export function encryptSession(user: User): string {
  const data: SessionData = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  return Buffer.from(JSON.stringify(data)).toString('base64');
}

export function decryptSession(sessionStr: string): SessionData | null {
  try {
    const raw = Buffer.from(sessionStr, 'base64').toString('utf-8');
    return JSON.parse(raw) as SessionData;
  } catch (e) {
    return null;
  }
}

export function getSession(req: NextRequest): SessionData | null {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME);
  if (!cookie || !cookie.value) return null;
  return decryptSession(cookie.value);
}

export function setSessionCookie(res: NextResponse, user: User) {
  const sessionStr = encryptSession(user);
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: sessionStr,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.delete(SESSION_COOKIE_NAME);
}

// Helper to check permissions in API routes
export function verifyRole(session: SessionData | null, allowedRoles: string[]): boolean {
  if (!session) return false;
  return allowedRoles.includes(session.role);
}

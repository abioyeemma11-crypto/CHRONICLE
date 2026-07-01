import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseStatus, pullFromSupabase, pushToSupabase } from '@/lib/db';
import { getSession, verifyRole } from '@/lib/session';

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const status = await getSupabaseStatus();
    return NextResponse.json({ status });
  } catch (error: any) {
    console.error('Fetch Supabase status error:', error);
    return NextResponse.json({ error: 'Failed to retrieve Supabase status: ' + error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSession(req);
    if (!verifyRole(session, ['admin'])) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    const { action } = await req.json();
    if (!action || !['pull', 'push'].includes(action)) {
      return NextResponse.json({ error: 'Invalid or missing action.' }, { status: 400 });
    }

    let result;
    if (action === 'pull') {
      result = await pullFromSupabase();
    } else {
      result = await pushToSupabase();
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Supabase operation error:', error);
    return NextResponse.json({ success: false, message: 'Operation failed: ' + error.message }, { status: 500 });
  }
}

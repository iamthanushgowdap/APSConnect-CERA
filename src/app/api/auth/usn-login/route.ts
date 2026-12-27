import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const USN_PATTERN = /^[A-Z0-9]{4,20}$/;
const RATE_WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(key: string): boolean {
  const now = Date.now();
  if (loginAttempts.size > 500) {
    for (const [k, v] of loginAttempts.entries()) {
      if (now > v.resetAt) loginAttempts.delete(k);
    }
  }
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Authentication service is not configured.' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const rawUsn = typeof body?.usn === 'string' ? body.usn.trim().toUpperCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!rawUsn || !password) {
      return NextResponse.json(
        { error: 'USN and password are required.' },
        { status: 400 }
      );
    }

    if (!USN_PATTERN.test(rawUsn)) {
      return NextResponse.json(
        { error: 'Invalid USN or password.' },
        { status: 401 }
      );
    }

    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',').pop()?.trim() || 'unknown';
    if (!checkLoginRateLimit(`ip:${clientIp}`) || !checkLoginRateLimit(`usn:${rawUsn}`)) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Safe parameterized lookups (no PostgREST .or() string interpolation)
    let profile: { email: string | null; role: string | null } | null = null;

    const { data: byUsnRows, error: usnErr } = await supabaseAdmin
      .from('user_profiles')
      .select('email, role')
      .ilike('usn', rawUsn)
      .in('role', ['student', 'alumni'])
      .limit(2);

    if (usnErr) {
      console.error('USN lookup error:', usnErr);
      return NextResponse.json(
        { error: 'Unable to verify USN right now. Please try again.' },
        { status: 500 }
      );
    }

    if (byUsnRows && byUsnRows.length > 1) {
      return NextResponse.json(
        { error: 'Invalid USN or password.' },
        { status: 401 }
      );
    }

    profile = byUsnRows?.[0] || null;

    if (!profile?.email) {
      const { data: bySidRows, error: sidErr } = await supabaseAdmin
        .from('user_profiles')
        .select('email, role')
        .ilike('student_id', rawUsn)
        .in('role', ['student', 'alumni'])
        .limit(2);

      if (sidErr) {
        console.error('Student ID lookup error:', sidErr);
        return NextResponse.json(
          { error: 'Unable to verify USN right now. Please try again.' },
          { status: 500 }
        );
      }

      if (bySidRows && bySidRows.length > 1) {
        return NextResponse.json(
          { error: 'Invalid USN or password.' },
          { status: 401 }
        );
      }

      profile = bySidRows?.[0] || null;
    }

    if (!profile?.email) {
      return NextResponse.json(
        { error: 'Invalid USN or password.' },
        { status: 401 }
      );
    }

    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: authData, error: authError } =
      await authClient.auth.signInWithPassword({
        email: profile.email.trim().toLowerCase(),
        password,
      });

    if (authError || !authData.session || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid USN or password.' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
      },
      userId: authData.user.id,
    });
  } catch (error) {
    console.error('USN login API error:', error);
    return NextResponse.json(
      { error: 'Unable to sign in right now. Please try again.' },
      { status: 500 }
    );
  }
}

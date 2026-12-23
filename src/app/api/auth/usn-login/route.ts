import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const USN_PATTERN = /^[A-Z0-9]{4,20}$/;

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

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Safe parameterized lookups (no PostgREST .or() string interpolation)
    let profile: { email: string | null; role: string | null } | null = null;

    const { data: byUsn, error: usnErr } = await supabaseAdmin
      .from('user_profiles')
      .select('email, role')
      .ilike('usn', rawUsn)
      .in('role', ['student', 'alumni'])
      .maybeSingle();

    if (usnErr) {
      console.error('USN lookup error:', usnErr);
      return NextResponse.json(
        { error: 'Unable to verify USN right now. Please try again.' },
        { status: 500 }
      );
    }

    profile = byUsn;

    if (!profile?.email) {
      const { data: byStudentId, error: sidErr } = await supabaseAdmin
        .from('user_profiles')
        .select('email, role')
        .ilike('student_id', rawUsn)
        .in('role', ['student', 'alumni'])
        .maybeSingle();

      if (sidErr) {
        console.error('Student ID lookup error:', sidErr);
        return NextResponse.json(
          { error: 'Unable to verify USN right now. Please try again.' },
          { status: 500 }
        );
      }

      profile = byStudentId;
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

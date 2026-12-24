import { NextRequest, NextResponse } from 'next/server';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

export type AllowedRole = 'admin' | 'faculty' | 'student' | 'alumni';

export interface AuthSuccess {
  ok: true;
  user: User;
  role: string;
  supabaseAdmin: SupabaseClient;
}

export interface AuthFailure {
  ok: false;
  response: NextResponse;
}

/**
 * Verifies the caller's Supabase session (via Authorization Bearer token or SSR cookies)
 * and optionally enforces that their profile role is in `allowedRoles`.
 */
export async function requireAuth(
  request: NextRequest,
  allowedRoles?: AllowedRole[]
): Promise<AuthSuccess | AuthFailure> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Server configuration error: Missing Supabase credentials' },
        { status: 500 }
      ),
    };
  }

  let user: User | null = null;

  // 1. Check Authorization: Bearer <access_token>
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      const tokenClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { data, error } = await tokenClient.auth.getUser(token);
      if (!error && data.user) {
        user = data.user;
      }
    }
  }

  // 2. Fallback to Supabase SSR cookies
  if (!user) {
    const cookieClient = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {
          // Read-only inside route handler auth checks
        },
      },
    });
    const { data, error } = await cookieClient.auth.getUser();
    if (!error && data.user) {
      user = data.user;
    }
  }

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Unauthorized: Valid session required' },
        { status: 401 }
      ),
    };
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('user_profiles')
    .select('role, is_approved')
    .eq('id', user.id)
    .single();

  if (profileError || !profile?.role) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Forbidden: User profile or role not found' },
        { status: 403 }
      ),
    };
  }

  const role = String(profile.role).toLowerCase();

  if (role === 'student' && profile.is_approved === false) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Forbidden: Account is pending approval' },
        { status: 403 }
      ),
    };
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role as AllowedRole)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      ),
    };
  }

  return { ok: true, user, role, supabaseAdmin };
}

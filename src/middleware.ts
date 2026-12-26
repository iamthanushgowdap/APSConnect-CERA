import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const AUTH_PAGES = ['/login', '/register', '/forgot-password'];

const ROLE_ROUTE_MAP: Array<{ prefix: string; allowedRoles: string[] }> = [
  { prefix: '/admin', allowedRoles: ['admin'] },
  { prefix: '/faculty', allowedRoles: ['faculty', 'admin'] },
  { prefix: '/student', allowedRoles: ['student', 'pending', 'alumni', 'admin'] },
  { prefix: '/alumni', allowedRoles: ['alumni', 'student', 'admin'] },
];

function getDashboardForRole(role?: string | null): string {
  switch (role?.toLowerCase()) {
    case 'admin':
      return '/admin';
    case 'faculty':
      return '/faculty';
    case 'alumni':
      return '/alumni';
    default:
      return '/student';
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthPage = AUTH_PAGES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const matchedRoute = ROLE_ROUTE_MAP.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  if (!isAuthPage && !matchedRoute) {
    return NextResponse.next();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If already logged in and visiting /login, /register, or /forgot-password, go straight to dashboard
  if (isAuthPage) {
    if (!user) {
      return response;
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    return NextResponse.redirect(
      new URL(getDashboardForRole(profile?.role), request.url)
    );
  }

  if (!user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  // Fail closed when profile lookup fails or role is missing
  if (profileError || !profile?.role) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = profile.role.toLowerCase();

  if (matchedRoute && !matchedRoute.allowedRoles.includes(role)) {
    return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/forgot-password',
    '/admin/:path*',
    '/faculty/:path*',
    '/student/:path*',
    '/alumni/:path*',
  ],
};

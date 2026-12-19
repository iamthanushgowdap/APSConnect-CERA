import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const ROLE_ROUTE_MAP: Array<{ prefix: string; allowedRoles: string[] }> = [
  { prefix: '/admin', allowedRoles: ['admin'] },
  { prefix: '/faculty', allowedRoles: ['faculty', 'admin'] },
  { prefix: '/student', allowedRoles: ['student', 'alumni', 'admin'] },
  { prefix: '/alumni', allowedRoles: ['alumni', 'student', 'admin'] },
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const matchedRoute = ROLE_ROUTE_MAP.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  if (!matchedRoute) {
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

  // If the profile lookup errored transiently, let the page handle auth instead of loop-redirecting
  if (profileError || !profile?.role) {
    return response;
  }

  const role = profile.role.toLowerCase();

  if (!matchedRoute.allowedRoles.includes(role)) {
    const fallbackPath =
      role === 'admin'
        ? '/admin'
        : role === 'faculty'
          ? '/faculty'
          : role === 'alumni'
            ? '/alumni'
            : '/student';

    return NextResponse.redirect(new URL(fallbackPath, request.url));
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/faculty/:path*', '/student/:path*', '/alumni/:path*'],
};

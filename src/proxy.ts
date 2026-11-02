import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Proxy (Next.js 16 edge middleware) — route protection layer.
 *
 * Runs at the EDGE before any page renders. Unauthenticated users
 * are redirected to /login before they ever see protected UI.
 *
 * Defense layers:
 *   1. This proxy (edge) → checks cookie existence (fast, runs before render)
 *   2. Dashboard layout (server component) → checks cookie server-side
 *   3. API routes (Express) → verifyAuth + verifyRole (ultimate protection)
 */

function getAuthCookie(request: NextRequest): string | undefined {
  const token =
    request.cookies.get('accessToken')?.value ||
    request.cookies.get('better-auth.session_token')?.value ||
    request.cookies.get('__Secure-better-auth.session_token')?.value;

  if (!token || token === 'undefined' || token === 'null') {
    return undefined;
  }
  return token;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = getAuthCookie(request);

  // ─── Protected routes: require authentication ─────────────────
  const isProtectedRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/account') ||
    pathname.startsWith('/orders');

  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ─── Authenticated users visiting login or register ───────────
  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/register');
  if (isAuthRoute && token) {
    const callbackUrl = request.nextUrl.searchParams.get('callbackUrl');
    if (callbackUrl && !callbackUrl.startsWith('/login') && !callbackUrl.startsWith('/register')) {
      return NextResponse.redirect(new URL(callbackUrl, request.url));
    }
    // Redirect logged-in users to home storefront (not blindly to /dashboard)
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Admin dashboard — requires admin auth
    '/dashboard/:path*',
    // Customer account pages — requires login
    '/account/:path*',
    '/orders/:path*',
    // Auth pages
    '/login',
    '/register',
  ],
};

'use server';

import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export interface DashboardUser {
  id: string;
  email: string;
  role: string;
  name?: string;
}

export type DashboardAuthResult =
  | { status: 'authorized'; user: DashboardUser }
  | { status: 'forbidden'; user: DashboardUser; reason: string }
  | { status: 'unauthenticated' };

const ALLOWED_ADMIN_ROLES = ['admin', 'moderator'];

/**
 * Enterprise-grade server-side authentication and authorization guard.
 *
 * Verifies identity and role through defense-in-depth:
 * 1. Checks JWT accessToken cookie if present (cryptographic signature verification)
 * 2. Checks Better Auth session via /api/auth/get-session (database session validation)
 *
 * Distinguishes between:
 * - 'unauthenticated': visitor is not logged in -> redirect to /login
 * - 'forbidden': visitor is logged in, but regular customer -> redirect to storefront (no infinite loop)
 * - 'authorized': visitor is confirmed admin/moderator -> grant dashboard access
 */
export async function verifyDashboardAuth(): Promise<DashboardAuthResult> {
  try {
    const cookieStore = await cookies();

    // ─── 1. Check JWT accessToken cookie ────────────────────────────
    const token = cookieStore.get('accessToken')?.value;
    const secret = process.env.JWT_ACCESS_SECRET;

    if (token && token !== 'undefined' && token !== 'null' && secret) {
      try {
        const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
        if (decoded?.email && (decoded?.sub || decoded?.id)) {
          const role = (decoded.role as string) || 'user';
          const user: DashboardUser = {
            id: (decoded.sub || decoded.id) as string,
            email: decoded.email as string,
            role,
            name: decoded.name as string | undefined,
          };

          if (ALLOWED_ADMIN_ROLES.includes(role)) {
            return { status: 'authorized', user };
          } else {
            return {
              status: 'forbidden',
              user,
              reason: `Role '${role}' is not authorized for dashboard access`,
            };
          }
        }
      } catch {
        // Token invalid/expired, fall through to Better Auth session check
      }
    }

    // ─── 2. Check Better Auth session cookie ─────────────────────────
    const sessionToken =
      cookieStore.get('better-auth.session_token')?.value ||
      cookieStore.get('__Secure-better-auth.session_token')?.value;

    if (sessionToken) {
      try {
        const apiUrl = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
        const allCookies = cookieStore.getAll();
        const cookieHeader = allCookies.map((c) => `${c.name}=${c.value}`).join('; ');

        const res = await fetch(`${apiUrl}/api/auth/get-session`, {
          method: 'GET',
          headers: {
            cookie: cookieHeader,
          },
          cache: 'no-store',
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            const role = data.user.role || 'user';
            const user: DashboardUser = {
              id: data.user.id,
              email: data.user.email,
              role,
              name: data.user.name,
            };

            if (ALLOWED_ADMIN_ROLES.includes(role)) {
              return { status: 'authorized', user };
            } else {
              return {
                status: 'forbidden',
                user,
                reason: `User with role '${role}' is not authorized for dashboard access`,
              };
            }
          }
        }
      } catch (sessionErr) {
        console.error('[verifyDashboardAuth] Error validating Better Auth session:', sessionErr);
      }
    }

    return { status: 'unauthenticated' };
  } catch (error) {
    console.error('[verifyDashboardAuth] Unexpected verification error:', error);
    return { status: 'unauthenticated' };
  }
}

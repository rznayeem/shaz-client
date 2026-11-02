import { cookies } from 'next/headers';

/**
 * Returns authentication headers for server-to-server API calls from Next.js Server Actions to Express.
 *
 * Forwards:
 * 1. Bearer token (if `accessToken` cookie exists)
 * 2. Entire Cookie string (including `better-auth.session_token` / `__Secure-better-auth.session_token`)
 *
 * This allows the Express server's `verifyAuth` middleware to validate identity via either
 * cryptographically signed JWT OR Better Auth session.
 */
export async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const cookieStore = await cookies();
    const headers: Record<string, string> = {};

    // 1. JWT Bearer token if present
    const accessToken = cookieStore.get('accessToken')?.value;
    if (accessToken && accessToken !== 'undefined' && accessToken !== 'null') {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    // 2. Forward cookies for Better Auth session verification
    const allCookies = cookieStore.getAll();
    const cookieHeader = allCookies.map((c) => `${c.name}=${c.value}`).join('; ');
    if (cookieHeader) {
      headers['Cookie'] = cookieHeader;
    }

    return headers;
  } catch {
    return {};
  }
}

import { createAuthClient } from 'better-auth/react';
import { phoneNumberClient } from 'better-auth/client/plugins';

// Server-compatible auth client for use in Server Components / Route Handlers.
// This re-exports the same client so `auth.api.getSession()` works with
// the `headers()` helper in Next.js server contexts.
const authClient = createAuthClient({
  baseURL:
    typeof window !== 'undefined'
      ? window.location.origin
      : (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'),
  plugins: [phoneNumberClient()],
});

export const auth = authClient;

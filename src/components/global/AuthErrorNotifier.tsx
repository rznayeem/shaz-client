'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

function AuthErrorNotifierInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const error = searchParams.get('error');
    if (error === 'unauthorized_admin_access') {
      toast.error('Access Denied', {
        description: 'You do not have administrator permissions to access the dashboard.',
        duration: 5000,
      });

      // Clean URL without refresh
      const url = new URL(window.location.href);
      url.searchParams.delete('error');
      window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
    }
  }, [searchParams, router]);

  return null;
}

export function AuthErrorNotifier() {
  return (
    <Suspense fallback={null}>
      <AuthErrorNotifierInner />
    </Suspense>
  );
}

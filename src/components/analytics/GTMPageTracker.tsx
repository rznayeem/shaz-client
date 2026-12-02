'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { captureOrderSourceFromUrl, pushVirtualPageView } from '@/lib/gtm';

/**
 * Tracks client-side App Router navigations in Google Tag Manager (`virtual_page_view`)
 * without duplicating the initial GTM `All Pages` PageView, and captures Meta/WhatsApp
 * attribution (`fbclid` / `utm_source`) across multi-page sessions.
 */
export function GTMPageTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isInitialMount = useRef(true);

  useEffect(() => {
    captureOrderSourceFromUrl();

    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const qs = searchParams?.toString();
    const fullPath = qs ? `${pathname}?${qs}` : pathname;
    pushVirtualPageView(fullPath);
  }, [pathname, searchParams]);

  return null;
}

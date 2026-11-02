'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { resolveRoute } from '@/lib/shopRoutes';

export default function ShopBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.replace('/shop', '').split('/').filter(Boolean);
  const route = segments.length > 0 ? resolveRoute(segments) : null;

  return (
    <nav className="flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[14px] mb-4 sm:mb-8 overflow-x-auto scrollbar-none whitespace-nowrap py-1">
      <Link
        href="/"
        className="text-paragraph hover:text-foreground transition-colors uppercase shrink-0"
      >
        HOME
      </Link>
      <span className="text-paragraph shrink-0">/</span>
      {route ? (
        <>
          <Link
            href="/shop"
            className="text-paragraph hover:text-foreground transition-colors uppercase shrink-0"
          >
            SHOP
          </Link>
          {route.breadcrumb.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="text-paragraph">/</span>
              <span
                className={
                  i === route.breadcrumb.length - 1
                    ? 'text-foreground font-medium uppercase'
                    : 'text-paragraph uppercase'
                }
              >
                {crumb}
              </span>
            </span>
          ))}
        </>
      ) : (
        <span className="text-foreground font-medium uppercase shrink-0">
          ALL PRODUCT
        </span>
      )}
    </nav>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { slugify } from '@/lib/slugify';

interface BlogFiltersProps {
  categories: string[];
}

export default function BlogFilters({ categories }: BlogFiltersProps) {
  const pathname = usePathname();
  const currentCategory = pathname?.startsWith('/blogs/')
    ? pathname.split('/').filter(Boolean).at(1) || 'all'
    : 'all';

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      <Link
        href="/blogs"
        className={cn(
          'px-5 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0',
          currentCategory === 'all'
            ? 'bg-foreground text-background shadow-sm'
            : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        All Articles
      </Link>
      {categories.map(category => {
        const categorySlug = slugify(category);
        const isActive = currentCategory === categorySlug;

        return (
          <Link
            key={categorySlug}
            href={`/blogs/${categorySlug}`}
            className={cn(
              'px-5 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0',
              isActive
                ? 'bg-foreground text-background shadow-sm'
                : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {category}
          </Link>
        );
      })}
    </div>
  );
}

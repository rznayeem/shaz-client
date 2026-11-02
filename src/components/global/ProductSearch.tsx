'use client';

import { Search, X } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ProductSearchProps {
  variant?: 'default' | 'navbar';
  className?: string;
}

export function ProductSearch({
  variant = 'default',
  className,
}: ProductSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get('search') || '';
  const [value, setValue] = useState(currentSearch);
  const [prevSearch, setPrevSearch] = useState(currentSearch);

  // Sync state with URL during render to avoid cascading renders
  if (currentSearch !== prevSearch) {
    setPrevSearch(currentSearch);
    setValue(currentSearch);
  }

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (value !== currentSearch) {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
          params.set('search', value);
        } else {
          params.delete('search');
        }

        const targetPath = variant === 'navbar' ? '/shop' : pathname;

        if (variant === 'navbar' && value && pathname !== '/shop') {
          const newParams = new URLSearchParams();
          newParams.set('search', value);
          router.push(`/shop?${newParams.toString()}`, { scroll: false });
        } else {
          router.push(`${targetPath}?${params.toString()}`, { scroll: false });
        }
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [value, currentSearch, pathname, router, searchParams, variant]);

  const handleClear = () => {
    setValue('');
    if (variant === 'navbar') {
      router.push('/shop', { scroll: false });
    } else {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('search');
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }
  };

  const isNavbar = variant === 'navbar';

  return (
    <div className={cn('relative flex items-center w-full', className)}>
      <div className="relative flex-1">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Search Here"
          className={cn(
            'w-full bg-white rounded-full py-2.5 px-6 text-sm text-black focus:outline-none pr-12',
            !isNavbar && 'border border-gray-200',
          )}
        />
        {/* Clear button inside input for clean look */}
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Clear search"
          >
            <X size={16} />
          </button>
        )}
        <button
          type="button"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#99092c] p-2 rounded-full text-white hover:bg-[#7a0723] transition-colors"
        >
          <Search size={18} />
        </button>
      </div>
    </div>
  );
}

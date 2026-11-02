'use client';

import { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, ChevronDown, LayoutGrid, ArrowRight, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CategoryItem } from '@/actions/categoryActions';
import { useMobileNav } from './mobile-nav-context';

interface NavLink {
  label: string;
  href: string;
}

interface MobileCategoryDrawerProps {
  categoryLinks: NavLink[];
  categories?: CategoryItem[];
}

type FilterParent = 'all' | 'men' | 'women' | 'kids';

/**
 * Client island: Mobile category horizontal scroll strip & luxury bottom sheet.
 * Mobile only (hidden on md and above).
 */
export function MobileCategoryDrawer({
  categoryLinks,
  categories = [],
}: MobileCategoryDrawerProps) {
  const pathname = usePathname();
  const { activeView, toggleView, closeAll } = useMobileNav();
  const drawerOpen = activeView === 'categories';
  const [selectedParent, setSelectedParent] = useState<FilterParent>('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeCategories = useMemo(() => {
    return categories.filter(c => c.isActive !== false);
  }, [categories]);

  const filteredCategories = useMemo(() => {
    if (selectedParent === 'all') return activeCategories;
    return activeCategories.filter(cat => {
      const p = (cat.parentCategory || '').toLowerCase();
      if (selectedParent === 'men') return p.includes('men') && !p.includes('women');
      if (selectedParent === 'women') return p.includes('women');
      if (selectedParent === 'kids') return p.includes('kid');
      return true;
    });
  }, [activeCategories, selectedParent]);

  const isLinkActive = (href: string) => {
    if (href === '/shop') return pathname === '/shop';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile category horizontal scroll strip */}
      <div className="flex md:hidden items-center justify-between gap-1 px-3 py-1.5 border-b border-gray-100 bg-white">
        {/* Horizontal scrollable category chips */}
        <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 pr-1">
          {categoryLinks.map(link => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={cn(
                  'text-[12px] font-medium py-1.5 px-3 rounded-full shrink-0 transition-all whitespace-nowrap border active:scale-95',
                  active
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] font-semibold shadow-xs'
                    : 'text-gray-700 hover:text-black hover:bg-gray-100 bg-gray-50/90 border-gray-200/60',
                )}
                onClick={closeAll}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* View All Categories trigger */}
        <button
          type="button"
          onClick={() => toggleView('categories')}
          aria-label="Toggle all categories"
          className={cn(
            'text-[12px] font-semibold py-1.5 px-2.5 rounded-full shrink-0 flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer ml-1 border active:scale-95',
            drawerOpen
              ? 'bg-[#54231F] text-white border-[#54231F]'
              : 'text-[#54231F] bg-[#F5F1E8] border-[#54231F]/25 hover:bg-[#EFE8DA]',
          )}
        >
          <LayoutGrid size={13} />
          <span>All</span>
          <ChevronDown
            size={12}
            className={cn(
              'transition-transform duration-200',
              drawerOpen && 'rotate-180',
            )}
          />
        </button>
      </div>

      {/* Luxury Bottom Sheet Drawer for Categories (Portaled to document.body) */}
      {drawerOpen && mounted && createPortal(
        <div className="md:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity duration-300 animate-in fade-in"
            onClick={closeAll}
          />

          {/* Bottom Sheet Panel */}
          <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[84vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300 ease-out border-t border-gray-100">
            {/* Grab Handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 bg-gray-300 rounded-full" />
            </div>

            {/* Header */}
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#F5F1E8] text-[#54231F] flex items-center justify-center">
                  <Layers size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                    Browse Categories
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {activeCategories.length} curated product categories
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAll}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-900 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close categories"
              >
                <X size={16} />
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="px-5 py-2.5 border-b border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 bg-gray-50/60">
              {(
                [
                  { id: 'all', label: 'All Collections' },
                  { id: 'men', label: 'Men' },
                  { id: 'women', label: 'Women' },
                  { id: 'kids', label: 'Kids' },
                ] as const
              ).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedParent(tab.id)}
                  className={cn(
                    'text-xs font-semibold py-1 px-3 rounded-full transition-all shrink-0 cursor-pointer',
                    selectedParent === tab.id
                      ? 'bg-black text-white shadow-xs'
                      : 'text-gray-600 hover:text-black hover:bg-gray-200/60 bg-white border border-gray-200/60',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Categories Grid */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2 pb-8 overscroll-contain">
              <div className="grid grid-cols-2 gap-2">
                {filteredCategories.length > 0
                  ? filteredCategories.map(cat => {
                      const parentSegment = (cat.parentCategory || 'men')
                        .toLowerCase()
                        .replace(' collection', '')
                        .trim();
                      const href =
                        cat.link || `/shop/${parentSegment}/${cat.slug}`;
                      const active = pathname === href;

                      return (
                        <Link
                          key={cat._id || cat.slug}
                          href={href}
                          prefetch={true}
                          className={cn(
                            'p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2 active:scale-98 group',
                            active
                              ? 'bg-[#F5F1E8] border-[#54231F]/40 shadow-xs'
                              : 'bg-white hover:bg-gray-50/80 border-gray-100 hover:border-gray-200',
                          )}
                          onClick={closeAll}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="text-[10px] text-[#54231F] uppercase font-bold tracking-wider">
                              {cat.parentCategory || 'Category'}
                            </span>
                            <span className="text-gray-400 group-hover:text-black group-hover:translate-x-0.5 transition-all text-xs">
                              →
                            </span>
                          </div>
                          <span className="text-[13px] font-semibold text-gray-900 truncate">
                            {cat.name}
                          </span>
                        </Link>
                      );
                    })
                  : categoryLinks.map(link => (
                      <Link
                        key={link.href}
                        href={link.href}
                        prefetch={true}
                        className="p-3 rounded-2xl border border-gray-100 bg-white hover:bg-gray-50/80 transition-all flex items-center justify-between"
                        onClick={closeAll}
                      >
                        <span className="text-[13px] font-semibold text-gray-900">
                          {link.label}
                        </span>
                        <ArrowRight size={13} className="text-gray-400" />
                      </Link>
                    ))}
              </div>

              {/* View All Products button */}
              <div className="pt-3">
                <Link
                  href="/shop"
                  prefetch={true}
                  onClick={closeAll}
                  className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-black transition-colors"
                >
                  <span>Explore Entire Store</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

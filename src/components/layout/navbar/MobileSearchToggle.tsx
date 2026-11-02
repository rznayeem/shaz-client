'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import { NavbarSearch } from './NavbarSearch';
import type { CategoryItem } from '@/actions/categoryActions';
import { useMobileNav } from './mobile-nav-context';
import { cn } from '@/lib/utils';

interface MobileSearchToggleProps {
  categories?: CategoryItem[];
}

export function MobileSearchToggle({ categories }: MobileSearchToggleProps) {
  const { activeView, toggleView, closeAll } = useMobileNav();
  const isOpen = activeView === 'search';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      {/* Mobile Header Search Toggle Button */}
      <button
        type="button"
        onClick={() => toggleView('search')}
        className={cn(
          'md:hidden p-2 rounded-full text-gray-700 hover:text-black transition-all cursor-pointer active:scale-95',
          isOpen ? 'bg-neutral-100 text-black' : 'hover:bg-gray-100/70',
        )}
        aria-label={isOpen ? 'Close search' : 'Open search'}
        title="Search"
      >
        {isOpen ? <X size={20} /> : <Search size={20} />}
      </button>

      {/* Expandable Mobile Search Bar Drawer (Portaled to document.body) */}
      {isOpen && mounted && createPortal(
        <div className="md:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity animate-in fade-in duration-200"
            onClick={closeAll}
          />

          {/* Search container fixed directly beneath the top header */}
          <div className="fixed left-0 right-0 top-0 z-50 bg-white border-b border-gray-200 px-4 py-3 shadow-2xl animate-in slide-in-from-top duration-250">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800">
                Search SHAZ Store
              </span>
              <button
                type="button"
                onClick={closeAll}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close search"
              >
                <X size={15} />
              </button>
            </div>
            <Suspense
              fallback={
                <div className="h-11 w-full bg-gray-100 rounded-full animate-pulse" />
              }
            >
              <NavbarSearch
                variant="mobile"
                categories={categories}
                onSearchSubmit={closeAll}
              />
            </Suspense>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

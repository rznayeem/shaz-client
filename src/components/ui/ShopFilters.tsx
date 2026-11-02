'use client';

import React, { Suspense, useState, useEffect, useCallback, useTransition } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronUp, SlidersHorizontal, X } from 'lucide-react';
import {
  collectionFilters,
  categoryFilters as defaultCategoryFilters,
  priceRangeFilters,
  type FilterGroup,
} from '@/data/filterData';
import { shopPath } from '@/lib/shopRoutes';

// ─── Collapsible Section ────────────────────────────────────────
const FilterSection: React.FC<{
  label: string;
  collapsible: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ label, collapsible, defaultOpen = true, children }) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <div className="py-5 border-b border-[#E5E5E5]">
      <button
        onClick={() => collapsible && setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full mb-4 cursor-pointer"
      >
        <span className="text-[14px] font-semibold text-foreground uppercase tracking-wider">
          {label}
        </span>
        {collapsible && (
          <ChevronUp
            size={18}
            className={`text-foreground transition-transform duration-200 ${
              isOpen ? '' : 'rotate-180'
            }`}
          />
        )}
      </button>
      {isOpen && children}
    </div>
  );
};

// ─── Navigation Link Row (for collections & categories) ──────────
const NavLinkRow: React.FC<{
  label: string;
  href: string;
  isActive: boolean;
  count: number;
}> = ({ label, href, isActive, count }) => (
  <Link
    href={href}
    prefetch={true}
    className={`flex items-center justify-between py-1.5 group transition-colors ${
      isActive ? 'font-medium' : ''
    }`}
  >
    <div className="flex items-center gap-2.5">
      <span
        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
          isActive
            ? 'bg-foreground border-foreground'
            : 'border-[#D9D9D9] group-hover:border-[#54231F]'
        }`}
      >
        {isActive && (
          <svg
            width="10"
            height="8"
            viewBox="0 0 10 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1 4L3.5 6.5L9 1"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span
        className={`text-[14px] transition-colors ${
          isActive
            ? 'text-foreground'
            : 'text-foreground group-hover:text-[#54231F]'
        }`}
      >
        {label}
      </span>
    </div>
    <span className="text-[13px] text-paragraph">{count}</span>
  </Link>
);

// ─── Checkbox Row for Price Filters ─────────────────────────────
const CheckboxRow: React.FC<{
  label: string;
  checked: boolean;
  count: number;
  isPending: boolean;
  onChange: () => void;
}> = ({ label, checked, count, isPending, onChange }) => (
  <label
    className={`flex items-center justify-between py-1.5 cursor-pointer group ${
      isPending ? 'opacity-70' : ''
    }`}
  >
    <div className="flex items-center gap-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 rounded border-[#D9D9D9] text-foreground focus:ring-foreground accent-foreground"
      />
      <span className="text-[14px] text-foreground group-hover:text-[#54231F] transition-colors">
        {label}
      </span>
    </div>
    <span className="text-[13px] text-paragraph">{count}</span>
  </label>
);

// ─── Isolated Price Filter Section (uses searchParams) ───────────
const PriceFilterSection: React.FC<{
  productCounts: Record<string, number>;
}> = ({ productCounts }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activePriceRange = searchParams.get('priceRange');
  const priceMin = searchParams.get('priceMin');
  const priceMax = searchParams.get('priceMax');

  const pushPriceParams = useCallback(
    (params: URLSearchParams) => {
      startTransition(() => {
        const query = params.toString();
        router.replace(`${pathname}${query ? `?${query}` : ''}`, {
          scroll: false,
        });
      });
    },
    [router, pathname],
  );

  const handleTogglePriceRange = (label: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get('priceRange') === label) {
      params.delete('priceRange');
    } else {
      params.set('priceRange', label);
    }
    pushPriceParams(params);
  };

  const handlePriceInput = (key: 'priceMin' | 'priceMax', value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    pushPriceParams(params);
  };

  return (
    <FilterSection label="PRICE" collapsible={false}>
      <div className="flex flex-col mb-4">
        {priceRangeFilters.map(range => (
          <CheckboxRow
            key={range.label}
            label={range.label}
            checked={activePriceRange === range.label}
            count={productCounts[range.label] || 0}
            isPending={isPending}
            onChange={() => handleTogglePriceRange(range.label)}
          />
        ))}
      </div>

      <div className="flex items-center gap-3 mt-2">
        <input
          type="number"
          defaultValue={priceMin || 500}
          onBlur={e => handlePriceInput('priceMin', e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter')
              handlePriceInput(
                'priceMin',
                (e.target as HTMLInputElement).value,
              );
          }}
          className="w-full bg-[#F5F5F5] rounded-full px-4 py-2.5 text-[14px] text-center text-foreground outline-none"
          min={0}
        />
        <span className="text-paragraph shrink-0">—</span>
        <input
          type="number"
          defaultValue={priceMax || 10000}
          onBlur={e => handlePriceInput('priceMax', e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter')
              handlePriceInput(
                'priceMax',
                (e.target as HTMLInputElement).value,
              );
          }}
          className="w-full bg-[#F5F5F5] rounded-full px-4 py-2.5 text-[14px] text-center text-foreground outline-none"
          min={0}
        />
      </div>
    </FilterSection>
  );
};

// ─── Instant Static Fallback for Price Section ──────────────────
const PriceSectionFallback: React.FC<{
  productCounts?: Record<string, number>;
}> = ({ productCounts = {} }) => (
  <FilterSection label="PRICE" collapsible={false}>
    <div className="flex flex-col mb-4">
      {priceRangeFilters.map(range => (
        <div
          key={range.label}
          className="flex items-center justify-between py-1.5"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded border border-[#D9D9D9] shrink-0" />
            <span className="text-[14px] text-foreground">{range.label}</span>
          </div>
          <span className="text-[13px] text-paragraph">
            {productCounts[range.label] || 0}
          </span>
        </div>
      ))}
    </div>

    <div className="flex items-center gap-3 mt-2">
      <div className="w-full bg-[#F5F5F5] rounded-full px-4 py-2.5 text-[14px] text-center text-foreground">
        500
      </div>
      <span className="text-paragraph shrink-0">—</span>
      <div className="w-full bg-[#F5F5F5] rounded-full px-4 py-2.5 text-[14px] text-center text-foreground">
        10000
      </div>
    </div>
  </FilterSection>
);

// ─── Isolated Clear Button (uses searchParams) ───────────────────
const ClearFilterButton: React.FC<{ activeSlug: string }> = ({
  activeSlug,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const hasPrice =
    searchParams.has('priceRange') ||
    searchParams.has('priceMin') ||
    searchParams.has('priceMax');
  const hasActive = activeSlug !== '' || hasPrice;

  if (!hasActive) return null;

  return (
    <button
      onClick={() => {
        startTransition(() => {
          router.replace('/shop', { scroll: false });
        });
      }}
      className="text-[14px] font-medium text-[#E53935] hover:underline transition-colors cursor-pointer"
    >
      Clear
    </button>
  );
};

export interface ShopFiltersProps {
  productCounts: Record<string, number>;
  categoryFilters?: FilterGroup[];
  dynamicCategoryFilters?: FilterGroup[];
}

// ─── Main ShopFilters Component ─────────────────────────────────
// Does NOT directly call useSearchParams() at the root level,
// preventing Next.js layout de-opt / disappearance during SSR.
const ShopFilters: React.FC<ShopFiltersProps> = ({
  productCounts,
  categoryFilters,
  dynamicCategoryFilters,
}) => {
  const activeCategoryFilters = dynamicCategoryFilters || categoryFilters || defaultCategoryFilters;
  const pathname = usePathname();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Derive active route state from pathname (always synchronous & SSR-safe)
  const pathSegments = pathname.replace('/shop', '').split('/').filter(Boolean);
  const activeSlug = pathSegments.join('/');

  const isCollectionActive = (value: string) => activeSlug === value;
  const isCategoryActive = (groupKey: string, value: string) =>
    activeSlug === `${groupKey}/${value}`;
  const isGenderActive = (groupKey: string) =>
    activeSlug === groupKey || activeSlug.startsWith(`${groupKey}/`);

  const toggleHref = (targetPath: string, isActive: boolean) =>
    isActive ? '/shop' : targetPath;

  // Auto-close mobile drawer when route changes
  useEffect(() => {
    setIsMobileDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileDrawerOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isMobileDrawerOpen]);

  // Handle escape key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileDrawerOpen(false);
    };
    if (isMobileDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isMobileDrawerOpen]);

  // Reusable filter lists to keep Desktop sidebar & Mobile drawer DRY
  const renderFilterSections = () => (
    <>
      {/* Collections — Path-based navigation (SSR safe, static feel) */}
      <FilterSection
        label={collectionFilters.label}
        collapsible={collectionFilters.collapsible}
      >
        <div className="flex flex-col">
          {collectionFilters.options.map(option => {
            const active = isCollectionActive(option.value);
            return (
              <NavLinkRow
                key={option.value}
                label={option.label}
                href={toggleHref(shopPath(option.value), active)}
                isActive={active}
                count={productCounts[option.value] || 0}
              />
            );
          })}
        </div>
      </FilterSection>

      {/* Category Filters — Path-based navigation (SSR safe, static feel) */}
      {activeCategoryFilters.map(group => (
        <FilterSection
          key={group.key}
          label={group.label}
          collapsible={group.collapsible}
          defaultOpen={isGenderActive(group.key)}
        >
          <div className="flex flex-col">
            {group.options.map(option => {
              const active = isCategoryActive(group.key, option.value);
              return (
                <NavLinkRow
                  key={option.value}
                  label={option.label}
                  href={toggleHref(
                    shopPath(group.key, option.value),
                    active,
                  )}
                  isActive={active}
                  count={productCounts[`${group.key}:${option.value}`] || 0}
                />
              );
            })}
          </div>
        </FilterSection>
      ))}

      {/* Price Range — Sub-component with instant static fallback */}
      <Suspense fallback={<PriceSectionFallback productCounts={productCounts} />}>
        <PriceFilterSection productCounts={productCounts} />
      </Suspense>
    </>
  );

  return (
    <>
      {/* ─── Mobile / Tablet Filter Trigger Bar (< lg) ─── */}
      <div className="block lg:hidden w-full mb-1">
        <div className="flex items-center justify-between gap-3 bg-neutral-50/80 border border-[#E5E5E5] rounded-xl px-4 py-2.5">
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="flex items-center gap-2 text-[13px] sm:text-[14px] font-semibold text-foreground uppercase tracking-wider cursor-pointer active:scale-95 transition-transform"
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
            {activeSlug !== '' && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-foreground text-white text-[10px] font-bold">
                1
              </span>
            )}
          </button>
          <Suspense fallback={null}>
            <ClearFilterButton activeSlug={activeSlug} />
          </Suspense>
        </div>
      </div>

      {/* ─── Mobile Slide-Over Drawer Modal (< lg) ─── */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Sheet */}
          <aside className="relative z-10 w-full max-w-xs sm:max-w-sm bg-white h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E5E5] shrink-0">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal size={17} className="text-foreground" />
                <h2 className="text-[17px] font-semibold text-foreground uppercase tracking-wider">
                  Filters
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <Suspense fallback={null}>
                  <ClearFilterButton activeSlug={activeSlug} />
                </Suspense>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 -mr-1.5 rounded-full hover:bg-neutral-100 text-foreground transition-colors cursor-pointer"
                  aria-label="Close filters"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto px-5 py-2">
              {renderFilterSections()}
            </div>

            {/* Drawer Footer CTA */}
            <div className="p-4 border-t border-[#E5E5E5] bg-white shrink-0">
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="w-full py-3 px-4 bg-foreground text-white text-[13px] font-semibold tracking-wider uppercase rounded-full hover:bg-black/90 transition-colors text-center cursor-pointer shadow-sm active:scale-[0.98]"
              >
                View Products
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ─── Desktop Sidebar (100% Identical Design for lg+) ─── */}
      <aside className="hidden lg:block w-70 shrink-0">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
          <h2 className="text-[20px] font-semibold text-foreground uppercase tracking-wider">
            FILTER
          </h2>
          <Suspense
            fallback={
              activeSlug !== '' ? (
                <span className="text-[14px] font-medium text-[#E53935]">
                  Clear
                </span>
              ) : null
            }
          >
            <ClearFilterButton activeSlug={activeSlug} />
          </Suspense>
        </div>

        {renderFilterSections()}
      </aside>
    </>
  );
};

// ─── 100% Matching Static Fallback for Sidebar & Mobile Trigger ────
export const ShopFiltersFallback: React.FC<Partial<ShopFiltersProps>> = ({
  productCounts = {},
  categoryFilters,
  dynamicCategoryFilters,
}) => {
  const activeCategoryFilters = dynamicCategoryFilters || categoryFilters || defaultCategoryFilters;

  return (
    <>
      {/* Mobile Skeleton Trigger Bar (< lg) */}
      <div className="block lg:hidden w-full mb-1">
        <div className="flex items-center justify-between gap-3 bg-neutral-50 border border-[#E5E5E5] rounded-xl px-4 py-2.5">
          <div className="flex items-center gap-2 text-[13px] sm:text-[14px] font-semibold text-neutral-400 uppercase tracking-wider">
            <SlidersHorizontal size={15} />
            <span>Filters</span>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar (lg+) */}
      <aside className="hidden lg:block w-70 shrink-0">
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
          <h2 className="text-[20px] font-semibold text-foreground uppercase tracking-wider">
            FILTER
          </h2>
        </div>

        {/* Collections */}
        <div className="py-5 border-b border-[#E5E5E5]">
          <div className="flex items-center justify-between w-full mb-4">
            <span className="text-[14px] font-semibold text-foreground uppercase tracking-wider">
              {collectionFilters.label}
            </span>
          </div>
          <div className="flex flex-col">
            {collectionFilters.options.map(option => (
              <div
                key={option.value}
                className="flex items-center justify-between py-1.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-4 h-4 rounded border border-[#D9D9D9] shrink-0" />
                  <span className="text-[14px] text-foreground">
                    {option.label}
                  </span>
                </div>
                <span className="text-[13px] text-paragraph">
                  {productCounts[option.value] || 0}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        {activeCategoryFilters.map(group => (
          <div key={group.key} className="py-5 border-b border-[#E5E5E5]">
            <div className="flex items-center justify-between w-full mb-4">
              <span className="text-[14px] font-semibold text-foreground uppercase tracking-wider">
                {group.label}
              </span>
              <ChevronUp size={18} className="text-foreground" />
            </div>
            <div className="flex flex-col">
              {group.options.map(option => (
                <div
                  key={option.value}
                  className="flex items-center justify-between py-1.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded border border-[#D9D9D9] shrink-0" />
                    <span className="text-[14px] text-foreground">
                      {option.label}
                    </span>
                  </div>
                  <span className="text-[13px] text-paragraph">
                    {productCounts[`${group.key}:${option.value}`] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Price */}
        <PriceSectionFallback productCounts={productCounts} />
      </aside>
    </>
  );
};

export default ShopFilters;

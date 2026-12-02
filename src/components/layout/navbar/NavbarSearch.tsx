'use client';

import React, {
  useState,
  useRef,
  useEffect,
  useTransition,
  useMemo,
} from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Search,
  ChevronDown,
  X,
  Loader2,
  TrendingUp,
  Clock,
  ArrowRight,
  Check,
  Package,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CategoryItem } from '@/actions/categoryActions';
import type { Product } from '@/types/product';
import {
  searchLiveProductsAction,
  type LiveSearchResult,
} from '@/actions/productActions';
import {
  buildNavbarCategoryGroups,
  buildSearchUrl,
  type NavbarCategoryOption,
} from '@/lib/searchCategories';
import { trackSearch } from '@/lib/gtm';

const POPULAR_SEARCHES = [
  'Kashmiri Shawl',
  'Paisley Border Shawl',
  'Kani Weave Shawl',
  'Pashmina Touch',
  'Heritage Wrap',
  'New Arrival',
  'Best Sellers',
];

const RECENT_SEARCHES_KEY = 'shaz_recent_searches_v1';

// In-memory query cache for 0ms instant response on backspaces
const liveSearchCache = new Map<string, LiveSearchResult>();

export interface NavbarSearchProps {
  categories?: CategoryItem[];
  variant?: 'navbar' | 'mobile';
  className?: string;
  onSearchSubmit?: () => void;
}

export function NavbarSearch({
  categories,
  variant = 'navbar',
  className,
  onSearchSubmit,
}: NavbarSearchProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  // Normalized category groups
  const { allOptions, groups, defaultOption } = useMemo(
    () => buildNavbarCategoryGroups(categories),
    [categories],
  );

  const [selectedCategory, setSelectedCategory] =
    useState<NavbarCategoryOption>(defaultOption);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categoryFilterText, setCategoryFilterText] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const [liveResults, setLiveResults] = useState<LiveSearchResult | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync initial search value from URL if on shop page
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlQuery = params.get('q') || params.get('search') || '';
      if (urlQuery && !searchTerm) {
        setSearchTerm(urlQuery);
      }
    }
  }, []);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.slice(0, 5));
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    try {
      const updated = [
        trimmed,
        ...recentSearches.filter(
          s => s.toLowerCase() !== trimmed.toLowerCase(),
        ),
      ].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const removeRecentSearch = (e: React.MouseEvent, termToRemove: string) => {
    e.stopPropagation();
    try {
      const updated = recentSearches.filter(s => s !== termToRemove);
      setRecentSearches(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  // Close popups on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDropdownOpen(false);
      }
      if (containerRef.current && !containerRef.current.contains(target)) {
        setIsResultsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setIsResultsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Debounced predictive live search
  useEffect(() => {
    const trimmed = searchTerm.trim();

    if (trimmed.length < 2) {
      setLiveResults(null);
      setIsSearching(false);
      return;
    }

    const cacheKey = `${selectedCategory.value}::${trimmed.toLowerCase()}`;

    // 0ms instant cache hit
    if (liveSearchCache.has(cacheKey)) {
      setLiveResults(liveSearchCache.get(cacheKey)!);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await searchLiveProductsAction({
          searchTerm: trimmed,
          gender: selectedCategory.gender,
          category: selectedCategory.category,
          collection: selectedCategory.collection,
          limit: 6,
        });

        liveSearchCache.set(cacheKey, res);
        setLiveResults(res);
      } catch (err) {
        console.error('Error fetching live search:', err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory]);

  // Execute full search navigation
  const executeSearch = (
    termToSearch: string,
    categoryOption: NavbarCategoryOption = selectedCategory,
  ) => {
    const trimmed = termToSearch.trim();
    if (trimmed) {
      saveRecentSearch(trimmed);
    }

    const targetUrl = buildSearchUrl(categoryOption, trimmed);
    if (trimmed) {
      trackSearch(trimmed, categoryOption?.label);
    }

    setIsResultsOpen(false);
    setDropdownOpen(false);
    if (onSearchSubmit) onSearchSubmit();

    startTransition(() => {
      router.push(targetUrl);
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    // If an item in live results is highlighted via arrow keys
    if (
      focusedIndex >= 0 &&
      liveResults?.products &&
      liveResults.products[focusedIndex]
    ) {
      const highlighted = liveResults.products[focusedIndex];
      saveRecentSearch(searchTerm);
      setIsResultsOpen(false);
      if (onSearchSubmit) onSearchSubmit();
      router.push(`/product/${highlighted.slug}`);
      return;
    }

    executeSearch(searchTerm);
  };

  // Keyboard navigation within search results
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isResultsOpen) {
      if (e.key === 'ArrowDown') {
        setIsResultsOpen(true);
      }
      return;
    }

    const maxItems = liveResults?.products?.length || 0;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => (prev < maxItems - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => (prev > 0 ? prev - 1 : maxItems - 1));
    } else if (e.key === 'Escape') {
      setIsResultsOpen(false);
      setFocusedIndex(-1);
    }
  };

  // Filtered categories within the category dropdown
  const filteredCategoryGroups = useMemo(() => {
    const filter = categoryFilterText.trim().toLowerCase();
    if (!filter) return groups;

    return groups
      .map(group => ({
        ...group,
        options: group.options.filter(
          opt =>
            opt.label.toLowerCase().includes(filter) ||
            opt.fullLabel.toLowerCase().includes(filter) ||
            group.groupName.toLowerCase().includes(filter),
        ),
      }))
      .filter(group => group.options.length > 0);
  }, [groups, categoryFilterText]);

  const isMobile = variant === 'mobile';

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {/* ── Main Search Form ── */}
      <form
        onSubmit={handleFormSubmit}
        className={cn(
          'flex items-center w-full bg-white border border-gray-300 rounded-full transition-all duration-200',
          'hover:border-gray-400 focus-within:border-black focus-within:ring-2 focus-within:ring-black/10 focus-within:shadow-sm',
          isMobile ? 'h-11 sm:h-12' : 'h-11',
        )}
      >
        {/* Category Dropdown Trigger */}
        <div ref={dropdownRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setDropdownOpen(prev => !prev);
              setIsResultsOpen(false);
            }}
            className={cn(
              'flex items-center gap-1.5 px-3 sm:px-4 text-[13px] font-medium text-gray-700 hover:text-black transition-colors',
              'border-r border-gray-200 cursor-pointer whitespace-nowrap h-full select-none',
            )}
            title={selectedCategory.fullLabel}
          >
            <span className="max-w-[100px] sm:max-w-[130px] truncate text-left">
              {selectedCategory.label}
            </span>
            <ChevronDown
              size={14}
              className={cn(
                'shrink-0 text-gray-400 transition-transform duration-200',
                dropdownOpen && 'rotate-180 text-black',
              )}
            />
          </button>

          {/* Category Dropdown Popover */}
          {dropdownOpen && (
            <div
              className={cn(
                'absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col',
                'animate-in fade-in zoom-in-95 duration-150',
                isMobile ? 'w-72 max-w-[85vw]' : 'w-72 sm:w-80',
              )}
            >
              {/* Category Search Input */}
              <div className="p-2 border-b border-gray-100 bg-neutral-50/70">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 focus-within:border-black transition-colors">
                  <Search size={14} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={categoryFilterText}
                    onChange={e => setCategoryFilterText(e.target.value)}
                    placeholder="Search categories..."
                    className="w-full text-[12px] text-gray-700 placeholder:text-gray-400 bg-transparent outline-none"
                    autoFocus
                  />
                  {categoryFilterText && (
                    <button
                      type="button"
                      onClick={() => setCategoryFilterText('')}
                      className="text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Grouped Category Options */}
              <div className="max-h-72 overflow-y-auto overscroll-contain py-1.5 scrollbar-thin">
                {filteredCategoryGroups.length === 0 ? (
                  <div className="py-6 text-center text-[12px] text-gray-400">
                    No matching categories found
                  </div>
                ) : (
                  filteredCategoryGroups.map(group => (
                    <div key={group.groupName} className="mb-1.5 last:mb-0">
                      <div className="px-3.5 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {group.groupName}
                      </div>
                      <div className="flex flex-col">
                        {group.options.map(option => {
                          const isSelected =
                            selectedCategory.value === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => {
                                setSelectedCategory(option);
                                setDropdownOpen(false);
                                setCategoryFilterText('');
                                inputRef.current?.focus();
                              }}
                              className={cn(
                                'w-full text-left px-3.5 py-1.5 text-[13px] flex items-center justify-between transition-colors cursor-pointer',
                                isSelected
                                  ? 'bg-neutral-100 font-semibold text-black'
                                  : 'text-gray-700 hover:bg-neutral-50 hover:text-black',
                              )}
                            >
                              <span className="truncate">{option.label}</span>
                              {isSelected && (
                                <Check
                                  size={14}
                                  className="text-black shrink-0 ml-2"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Search Input Field */}
        <div className="relative flex-1 flex items-center h-full">
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setIsResultsOpen(true);
              setFocusedIndex(-1);
            }}
            onFocus={() => setIsResultsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedCategory.value !== 'all'
                ? `Search in ${selectedCategory.label}...`
                : 'Search entire store here...'
            }
            className="w-full h-full px-3.5 sm:px-4 text-[13px] sm:text-[14px] text-gray-900 placeholder:text-gray-400 bg-transparent outline-none"
            autoComplete="off"
            aria-autocomplete="list"
          />

          {/* Loading indicator or Clear button */}
          <div className="flex items-center gap-1.5 shrink-0 pr-2">
            {isSearching && (
              <Loader2 size={16} className="animate-spin text-gray-400" />
            )}

            {searchTerm && !isSearching && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setLiveResults(null);
                  inputRef.current?.focus();
                }}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Submit Search Button */}
        <button
          type="submit"
          className="shrink-0 mr-1.5 p-2 rounded-full text-gray-500 hover:text-white hover:bg-black transition-all cursor-pointer flex items-center justify-center"
          aria-label="Submit search"
        >
          <Search size={17} />
        </button>
      </form>

      {/* ── Predictive Autocomplete Popover (Live Results) ── */}
      {isResultsOpen && (
        <div
          className={cn(
            'absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col',
            'animate-in fade-in slide-in-from-top-2 duration-150',
          )}
        >
          {/* 1. INITIAL STATE: Input is focused with < 2 characters */}
          {searchTerm.trim().length < 2 && (
            <div className="p-4 sm:p-5 flex flex-col gap-4">
              {/* Recent Searches (if available) */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock size={12} />
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRecentSearches([]);
                        try {
                          localStorage.removeItem(RECENT_SEARCHES_KEY);
                        } catch {}
                      }}
                      className="text-[11px] text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map(term => (
                      <span
                        key={term}
                        onClick={() => {
                          setSearchTerm(term);
                          executeSearch(term);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[12px] text-gray-800 transition-colors cursor-pointer"
                      >
                        <span>{term}</span>
                        <button
                          type="button"
                          onClick={e => removeRecentSearch(e, term)}
                          className="text-gray-400 hover:text-black cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Searches */}
              <div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                  <TrendingUp size={12} />
                  Popular Searches
                </span>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map(term => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setSearchTerm(term);
                        executeSearch(term);
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-gray-200 hover:border-black hover:bg-black hover:text-white text-[12px] text-gray-700 transition-all cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. RESULTS STATE: Input has 2+ characters */}
          {searchTerm.trim().length >= 2 && (
            <div className="flex flex-col">
              {/* Category Suggestions (if any matched) */}
              {liveResults?.categories && liveResults.categories.length > 0 && (
                <div className="px-4 py-2.5 bg-neutral-50/80 border-b border-gray-100 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0">
                    Categories:
                  </span>
                  {liveResults.categories.map(cat => (
                    <Link
                      key={cat.path}
                      href={cat.path}
                      onClick={() => {
                        saveRecentSearch(searchTerm);
                        setIsResultsOpen(false);
                        if (onSearchSubmit) onSearchSubmit();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[11px] font-medium text-gray-800 hover:bg-black hover:text-white hover:border-black transition-colors"
                    >
                      <span>{cat.label}</span>
                      <ArrowRight size={10} />
                    </Link>
                  ))}
                </div>
              )}

              {/* Product Matches */}
              <div className="max-h-80 overflow-y-auto overscroll-contain py-2 scrollbar-thin">
                {liveResults &&
                liveResults.products.length === 0 &&
                !isSearching ? (
                  <div className="py-8 px-4 text-center flex flex-col items-center gap-2">
                    <Package size={28} className="text-gray-300" />
                    <p className="text-[14px] font-medium text-gray-800">
                      No products found for &ldquo;{searchTerm}&rdquo;
                    </p>
                    <p className="text-[12px] text-gray-500 max-w-xs">
                      Try checking for spelling errors, using more general
                      words, or switching category to &ldquo;All
                      Categories&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    {liveResults?.products.map(
                      (product: Product, index: number) => {
                        const isHighlighted = focusedIndex === index;
                        const isOutOfStock =
                          typeof product.stock === 'number' &&
                          product.stock <= 0;

                        return (
                          <Link
                            key={product._id || product.id || product.slug}
                            href={`/product/${product.slug}`}
                            prefetch={true}
                            onClick={() => {
                              saveRecentSearch(searchTerm);
                              setIsResultsOpen(false);
                              if (onSearchSubmit) onSearchSubmit();
                            }}
                            className={cn(
                              'flex items-center gap-3.5 px-4 py-2.5 transition-colors',
                              isHighlighted
                                ? 'bg-neutral-100'
                                : 'hover:bg-neutral-50',
                            )}
                          >
                            {/* Thumbnail */}
                            <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                              <Image
                                src={product.image}
                                alt={product.title}
                                fill
                                className="object-cover"
                                sizes="44px"
                              />
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <div className="flex items-center gap-2">
                                <h4 className="text-[13px] font-medium text-gray-900 truncate">
                                  {product.title}
                                </h4>
                                {product.category && (
                                  <span className="hidden sm:inline-block px-2 py-0.2 rounded bg-neutral-100 text-[10px] uppercase font-semibold text-gray-500">
                                    {product.category}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[12px] font-semibold text-gray-900">
                                  TK. {product.price.toLocaleString('en-IN')}
                                </span>
                                {product.originalPrice && (
                                  <span className="text-[11px] text-gray-400 line-through">
                                    TK.{' '}
                                    {product.originalPrice.toLocaleString(
                                      'en-IN',
                                    )}
                                  </span>
                                )}
                                {isOutOfStock && (
                                  <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">
                                    Out of Stock
                                  </span>
                                )}
                              </div>
                            </div>

                            <ArrowRight
                              size={14}
                              className="text-gray-400 group-hover:text-black shrink-0 transition-transform"
                            />
                          </Link>
                        );
                      },
                    )}
                  </div>
                )}
              </div>

              {/* View All Results Footer CTA */}
              {liveResults && liveResults.products.length > 0 && (
                <div className="p-3 bg-neutral-50 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[12px] text-gray-500">
                    Showing {liveResults.products.length} of{' '}
                    {liveResults.totalMatches} matches
                  </span>
                  <button
                    type="button"
                    onClick={() => executeSearch(searchTerm)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-black hover:underline cursor-pointer"
                  >
                    <span>View all results</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default NavbarSearch;

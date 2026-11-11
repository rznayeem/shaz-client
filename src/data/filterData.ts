// ─── Filter configuration for the shop page ────────────────────
// Defines the sidebar filter structure. Product-agnostic —
// counts will be computed dynamically from product data.

export type FilterGroup = {
  key: string;
  label: string;
  collapsible: boolean;
  options: FilterOption[];
};

export type FilterOption = {
  value: string;
  label: string;
};

export type PriceRange = {
  label: string;
  min: number;
  max: number | null;
};

// ─── Collections (marketing labels, multi-select) ───────────────
export const collectionFilters: FilterGroup = {
  key: 'collection',
  label: 'COLLECTIONS',
  collapsible: false,
  options: [
    { value: 'seasonal', label: 'Seasonal Collection' },
    { value: 'best-seller', label: 'Best Sellers' },
    { value: 'new-arrival', label: 'New Arrivals' },
    { value: 'special-offers', label: 'Special Offers' },
  ],
};

// ─── Category filters (product taxonomy by gender) ──────────────
// The `key` matches `ProductGender`, `value` matches `product.category`
export const categoryFilters: FilterGroup[] = [
  {
    key: 'mens',
    label: "MEN'S SHAWL COLLECTION",
    collapsible: true,
    options: [
      { value: 'kashmiri-shawl', label: 'KASHMIRI SHAWL' },
      { value: 'paisley-shawl', label: 'PAISLEY BORDER SHAWL' },
      { value: 'kani-shawl', label: 'KANI WEAVE SHAWL' },
      { value: 'pashmina-shawl', label: 'PASHMINA TOUCH SHAWL' },
    ],
  },
  {
    key: 'womens',
    label: "WOMEN'S SHAWL COLLECTION",
    collapsible: true,
    options: [
      { value: 'kashmiri-shawl', label: 'KASHMIRI HERITAGE WRAP' },
      { value: 'paisley-shawl', label: 'ARTISANAL PAISLEY STOLE' },
    ],
  },
  {
    key: 'kids',
    label: "KID'S COLLECTION",
    collapsible: true,
    options: [
      { value: 'kids-winter-set', label: 'WINTER FLEECE 2PC SET' },
      { value: 'kids-party-set', label: 'RUFFLE & DENIM 2PC SET' },
    ],
  },
];

// ─── Price ranges ───────────────────────────────────────────────
export const priceRangeFilters: PriceRange[] = [
  { label: 'TK. 1,000 Under', min: 0, max: 1000 },
  { label: 'TK. 1,000 - TK. 2,000', min: 1000, max: 2000 },
  { label: 'TK. 2,000 - TK. 3,000', min: 2000, max: 3000 },
  { label: 'More Than TK. 3,000', min: 3000, max: null },
];

// ─── Active filter state shape ──────────────────────────────────
export type ShopFilterState = {
  collections: string[];
  categories: string[];
  priceRange: string | null;
  priceMin: number;
  priceMax: number;
};

export const DEFAULT_FILTER_STATE: ShopFilterState = {
  collections: [],
  categories: [],
  priceRange: null,
  priceMin: 500,
  priceMax: 10000,
};

/**
 * Enterprise Dynamic Filter Builder
 * Merges dynamic database categories with baseline defaults,
 * mapping them into proper department groups (Men, Women, Kids Collection, Custom)
 * so sidebar filters update automatically when categories are managed in the dashboard.
 */
export function buildDynamicCategoryFilters(
  dbCategories?: Array<{
    name: string;
    slug: string;
    parentCategory: string;
    link?: string;
    isActive?: boolean;
  }>,
): FilterGroup[] {
  if (!dbCategories || dbCategories.length === 0) {
    return categoryFilters;
  }

  const parentMap: Record<string, { key: string; label: string }> = {
    men: { key: 'mens', label: "MEN'S COLLECTION" },
    mens: { key: 'mens', label: "MEN'S COLLECTION" },
    women: { key: 'womens', label: "WOMEN'S COLLECTION" },
    womens: { key: 'womens', label: "WOMEN'S COLLECTION" },
    'kids collection': { key: 'kids', label: "KID'S COLLECTION" },
    kids: { key: 'kids', label: "KID'S COLLECTION" },
  };

  const groupsMap = new Map<string, FilterGroup>();

  // Initialize with standard department groups
  categoryFilters.forEach(baseGroup => {
    groupsMap.set(baseGroup.key, {
      key: baseGroup.key,
      label: baseGroup.label,
      collapsible: baseGroup.collapsible,
      options: [],
    });
  });

  const seenOptions = new Set<string>();

  // Populate from active DB categories
  dbCategories.forEach(cat => {
    if (cat.isActive === false) return;

    const parentNorm = (cat.parentCategory || 'Men').toLowerCase().trim();
    const groupMeta = parentMap[parentNorm] || {
      key: parentNorm.replace(/\s+/g, '-'),
      label: `${(cat.parentCategory || 'Other').toUpperCase()} COLLECTION`,
    };

    if (!groupsMap.has(groupMeta.key)) {
      groupsMap.set(groupMeta.key, {
        key: groupMeta.key,
        label: groupMeta.label,
        collapsible: true,
        options: [],
      });
    }

    // Extract category slug value from link or slug
    let value = '';
    if (cat.link && cat.link.startsWith('/shop/')) {
      const parts = cat.link.split('/').filter(Boolean);
      value = parts.length > 2 ? parts[2] : parts[1] || cat.slug;
    } else {
      value = cat.slug.replace(/^(mens|womens|kids)-/, '');
    }

    const uniqueKey = `${groupMeta.key}:${value}`;
    if (!seenOptions.has(uniqueKey)) {
      seenOptions.add(uniqueKey);
      groupsMap.get(groupMeta.key)!.options.push({
        value,
        label: cat.name.toUpperCase(),
      });
    }
  });

  // Assemble groups — if a standard department has dynamic options, use them; otherwise fallback
  const result: FilterGroup[] = [];
  groupsMap.forEach(group => {
    if (group.options.length > 0) {
      result.push(group);
    } else {
      const fallback = categoryFilters.find(f => f.key === group.key);
      if (fallback) {
        result.push(fallback);
      }
    }
  });

  return result.length > 0 ? result : categoryFilters;
}

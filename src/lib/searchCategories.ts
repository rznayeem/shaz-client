import {
  collectionFilters,
  categoryFilters as defaultCategoryFilters,
} from '@/data/filterData';
import type { CategoryItem } from '@/actions/categoryActions';

export interface NavbarCategoryOption {
  label: string;
  fullLabel: string;
  value: string;
  type: 'all' | 'collection' | 'gender' | 'category';
  path: string;
  group: string;
  gender?: string;
  category?: string;
  collection?: string;
}

export interface NavbarCategoryGroup {
  groupName: string;
  options: NavbarCategoryOption[];
}

export const ALL_CATEGORIES_OPTION: NavbarCategoryOption = {
  label: 'All Categories',
  fullLabel: 'All Categories',
  value: 'all',
  type: 'all',
  path: '/shop',
  group: 'General',
};

const departmentMetaMap: Record<string, { key: string; label: string; path: string }> = {
  men: { key: 'mens', label: "Men's Collection", path: '/shop/mens' },
  mens: { key: 'mens', label: "Men's Collection", path: '/shop/mens' },
  women: { key: 'womens', label: "Women's Collection", path: '/shop/womens' },
  womens: { key: 'womens', label: "Women's Collection", path: '/shop/womens' },
  'kids collection': { key: 'kids', label: "Kid's Collection", path: '/shop/kids' },
  kids: { key: 'kids', label: "Kid's Collection", path: '/shop/kids' },
};

/**
 * Builds category groups strictly from active database categories.
 * If database categories are present, only actual DB categories are shown.
 * Falls back to baseline defaults only if the database category list is empty.
 */
export function buildNavbarCategoryGroups(
  dbCategories?: CategoryItem[],
): {
  allOptions: NavbarCategoryOption[];
  groups: NavbarCategoryGroup[];
  defaultOption: NavbarCategoryOption;
} {
  const groups: NavbarCategoryGroup[] = [];
  const allOptions: NavbarCategoryOption[] = [ALL_CATEGORIES_OPTION];

  // 1. General Group
  groups.push({
    groupName: 'General',
    options: [ALL_CATEGORIES_OPTION],
  });

  // 2. Featured Collections Group
  const collectionOptions: NavbarCategoryOption[] = collectionFilters.options.map(opt => {
    const item: NavbarCategoryOption = {
      label: opt.label,
      fullLabel: opt.label,
      value: `collection:${opt.value}`,
      type: 'collection',
      path: `/shop/${opt.value}`,
      group: 'Featured Collections',
      collection: opt.value,
    };
    allOptions.push(item);
    return item;
  });

  groups.push({
    groupName: 'Featured Collections',
    options: collectionOptions,
  });

  const activeCategories = Array.isArray(dbCategories)
    ? dbCategories.filter(c => c.isActive !== false)
    : [];

  // 3. Dynamic Database Categories
  if (activeCategories.length > 0) {
    // Group categories by their parentCategory from the database
    const parentGroupsMap = new Map<string, CategoryItem[]>();

    activeCategories.forEach(cat => {
      const parentRaw = (cat.parentCategory || 'Men').trim();
      if (!parentGroupsMap.has(parentRaw)) {
        parentGroupsMap.set(parentRaw, []);
      }
      parentGroupsMap.get(parentRaw)!.push(cat);
    });

    // Sort parent groups: Men first, Women second, Kids third, then others alphabetically
    const orderPriority: Record<string, number> = {
      men: 1,
      mens: 1,
      women: 2,
      womens: 2,
      'kids collection': 3,
      kids: 3,
    };

    const sortedParents = Array.from(parentGroupsMap.keys()).sort((a, b) => {
      const pA = orderPriority[a.toLowerCase()] ?? 99;
      const pB = orderPriority[b.toLowerCase()] ?? 99;
      if (pA !== pB) return pA - pB;
      return a.localeCompare(b);
    });

    sortedParents.forEach(parentName => {
      const parentLower = parentName.toLowerCase();
      const meta = departmentMetaMap[parentLower] || {
        key: parentLower.replace(/\s+/g, '-'),
        label: `${parentName} Collection`,
        path: `/shop/${parentLower.replace(/\s+/g, '-')}`,
      };

      const groupOptions: NavbarCategoryOption[] = [];

      // Top-level "All [Department]" option
      const allParentOption: NavbarCategoryOption = {
        label: `All ${parentName}`,
        fullLabel: meta.label,
        value: `gender:${meta.key}`,
        type: 'gender',
        path: meta.path,
        group: meta.label,
        gender: meta.key,
      };
      groupOptions.push(allParentOption);
      allOptions.push(allParentOption);

      // Subcategories from the database under this parent
      const catList = parentGroupsMap.get(parentName)!;
      catList.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

      catList.forEach(cat => {
        // Extract subcategory slug
        let subValue = '';
        if (cat.link && cat.link.startsWith('/shop/')) {
          const parts = cat.link.split('/').filter(Boolean);
          subValue = parts.length > 2 ? parts[2] : parts[1] || cat.slug;
        } else {
          subValue = cat.slug.replace(/^(mens|womens|kids)-/, '');
        }

        const resolvedPath = cat.link || `/shop/${meta.key}/${subValue}`;

        const item: NavbarCategoryOption = {
          label: cat.name,
          fullLabel: `${parentName}: ${cat.name}`,
          value: cat._id || `${meta.key}:${subValue}`,
          type: 'category',
          path: resolvedPath,
          group: meta.label,
          gender: meta.key,
          category: subValue,
        };

        groupOptions.push(item);
        allOptions.push(item);
      });

      groups.push({
        groupName: meta.label,
        options: groupOptions,
      });
    });
  } else {
    // Fallback baseline only if database returned 0 categories
    defaultCategoryFilters.forEach(baseGroup => {
      const depKey = baseGroup.key;
      const depLabel =
        depKey === 'mens'
          ? "Men's Collection"
          : depKey === 'womens'
            ? "Women's Collection"
            : depKey === 'kids'
              ? "Kid's Collection"
              : baseGroup.label;

      const depPath = `/shop/${depKey}`;
      const groupOptions: NavbarCategoryOption[] = [];

      const allDeptOption: NavbarCategoryOption = {
        label: `All ${depLabel.replace(" Collection", "")}`,
        fullLabel: depLabel,
        value: `gender:${depKey}`,
        type: 'gender',
        path: depPath,
        group: depLabel,
        gender: depKey,
      };
      groupOptions.push(allDeptOption);
      allOptions.push(allDeptOption);

      baseGroup.options.forEach(sub => {
        const subOption: NavbarCategoryOption = {
          label: sub.label,
          fullLabel: `${depLabel.replace(" Collection", "")}: ${sub.label}`,
          value: `${depKey}:${sub.value}`,
          type: 'category',
          path: `/shop/${depKey}/${sub.value}`,
          group: depLabel,
          gender: depKey,
          category: sub.value,
        };
        groupOptions.push(subOption);
        allOptions.push(subOption);
      });

      groups.push({
        groupName: depLabel,
        options: groupOptions,
      });
    });
  }

  return {
    allOptions,
    groups,
    defaultOption: ALL_CATEGORIES_OPTION,
  };
}

/**
 * Builds dynamic navigation links for the secondary navbar bar and mobile category drawer
 * from the active database categories.
 */
export function buildDynamicNavLinks(
  dbCategories?: CategoryItem[],
): Array<{ label: string; href: string }> {
  const links: Array<{ label: string; href: string }> = [
    { label: 'ALL PRODUCTS', href: '/shop' },
  ];

  const parentMap: Record<string, { label: string; href: string }> = {
    men: { label: 'MEN', href: '/shop/mens' },
    mens: { label: 'MEN', href: '/shop/mens' },
    women: { label: 'WOMEN', href: '/shop/womens' },
    womens: { label: 'WOMEN', href: '/shop/womens' },
    'kids collection': { label: 'KIDS COLLECTION', href: '/shop/kids' },
    kids: { label: 'KIDS COLLECTION', href: '/shop/kids' },
  };

  const seenParents = new Set<string>();

  if (Array.isArray(dbCategories)) {
    dbCategories.forEach(cat => {
      if (cat.isActive === false) return;
      const parentRaw = (cat.parentCategory || 'Men').trim();
      const parentLower = parentRaw.toLowerCase();
      if (!seenParents.has(parentLower)) {
        seenParents.add(parentLower);
        const meta = parentMap[parentLower] || {
          label: parentRaw.toUpperCase(),
          href: `/shop/${parentLower.replace(/\s+/g, '-')}`,
        };
        links.push(meta);
      }
    });
  }

  // Ensure standard Men & Women are present if no categories yet
  if (!seenParents.has('men') && !seenParents.has('mens')) {
    links.push({ label: 'MEN', href: '/shop/mens' });
  }
  if (!seenParents.has('women') && !seenParents.has('womens')) {
    links.push({ label: 'WOMEN', href: '/shop/womens' });
  }

  // Standard marketing collections
  links.push({ label: 'NEW ARRIVAL', href: '/shop/new-arrival' });
  links.push({ label: 'FEATURED', href: '/shop/best-seller' });
  links.push({ label: 'SEASONAL', href: '/shop/seasonal' });

  // Kids if present in DB
  if (seenParents.has('kids') || seenParents.has('kids collection')) {
    if (!links.some(l => l.href === '/shop/kids')) {
      links.push({ label: 'KIDS COLLECTION', href: '/shop/kids' });
    }
  }

  return links;
}

/**
 * Builds the canonical navigation search URL for an option and query
 */
export function buildSearchUrl(option: NavbarCategoryOption, query: string): string {
  const trimmed = query.trim();
  const searchParam = trimmed ? `q=${encodeURIComponent(trimmed)}` : '';

  if (option.type === 'all') {
    return searchParam ? `/shop?${searchParam}` : '/shop';
  }

  const base = option.path;
  if (!searchParam) return base;

  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}${searchParam}`;
}

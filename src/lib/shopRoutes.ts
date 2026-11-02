import {
  collectionFilters,
  categoryFilters,
} from '@/data/filterData';
import type { ProductGender, ProductCollection } from '@/types/product';

// ─── Route definitions ─────────────────────────────────────────
// Maps URL slugs to filter context. Single source of truth for
// both generateStaticParams and runtime slug resolution.

export type RouteType = 'collection' | 'gender' | 'gender-category';

export type ResolvedRoute = {
  type: RouteType;
  label: string;
  breadcrumb: string[];
  // Filter context
  gender?: ProductGender;
  category?: string;
  collection?: ProductCollection;
};

// ─── Build the full slug → route map ────────────────────────────
// This runs once at module init time (both at build and server).

function buildRouteMap(): Map<string, ResolvedRoute> {
  const map = new Map<string, ResolvedRoute>();

  // Collection routes: /shop/new-arrival, /shop/best-seller, etc.
  collectionFilters.options.forEach(opt => {
    map.set(opt.value, {
      type: 'collection',
      label: opt.label,
      breadcrumb: [opt.label],
      collection: opt.value as ProductCollection,
    });
  });

  // Gender routes: /shop/mens, /shop/womens, /shop/kids
  categoryFilters.forEach(group => {
    map.set(group.key, {
      type: 'gender',
      label: group.label,
      breadcrumb: [group.label],
      gender: group.key as ProductGender,
    });
  });

  return map;
}

// Gender + category routes: /shop/mens/jeans, /shop/womens/3pc, etc.
function buildNestedRouteMap(): Map<string, ResolvedRoute> {
  const map = new Map<string, ResolvedRoute>();

  categoryFilters.forEach(group => {
    group.options.forEach(opt => {
      const key = `${group.key}/${opt.value}`;
      map.set(key, {
        type: 'gender-category',
        label: opt.label,
        breadcrumb: [group.label, opt.label],
        gender: group.key as ProductGender,
        category: opt.value,
      });
    });
  });

  return map;
}

const ROUTE_MAP = buildRouteMap();
const NESTED_ROUTE_MAP = buildNestedRouteMap();

// ─── Public API ─────────────────────────────────────────────────

/**
 * Resolve a catch-all slug array to a route definition.
 * Returns undefined if the slug doesn't match any known route.
 */
export function resolveRoute(
  rawSlugs: string[],
): ResolvedRoute | undefined {
  if (!rawSlugs || rawSlugs.length === 0) return undefined;

  // Normalize aliases (e.g. men -> mens, women -> womens, featured -> best-seller)
  const normalizeSlug = (s: string) => {
    const lower = s.toLowerCase();
    if (lower === 'men') return 'mens';
    if (lower === 'women') return 'womens';
    if (lower === 'featured') return 'best-seller';
    return lower;
  };

  const slugs = rawSlugs.map(normalizeSlug);

  if (slugs.length === 1) {
    const staticRoute = ROUTE_MAP.get(slugs[0]);
    if (staticRoute) return staticRoute;

    // Check if slug is a valid department/gender
    const validGenders = ['mens', 'womens', 'kids', 'unisex'];
    if (validGenders.includes(slugs[0])) {
      const label =
        slugs[0] === 'mens'
          ? "MEN'S COLLECTION"
          : slugs[0] === 'womens'
            ? "WOMEN'S COLLECTION"
            : slugs[0] === 'kids'
              ? "KID'S COLLECTION"
              : `${slugs[0].toUpperCase()} COLLECTION`;

      return {
        type: 'gender',
        label,
        breadcrumb: [label],
        gender: slugs[0] as ProductGender,
      };
    }
    return undefined;
  }

  if (slugs.length === 2) {
    const key = `${slugs[0]}/${slugs[1]}`;
    const staticRoute = NESTED_ROUTE_MAP.get(key);
    if (staticRoute) return staticRoute;

    // Dynamic resolution for new categories added via dashboard
    const validGenders = ['mens', 'womens', 'kids', 'unisex'];
    if (validGenders.includes(slugs[0])) {
      const gender = slugs[0] as ProductGender;
      const categorySlug = slugs[1];
      const genderLabel =
        slugs[0] === 'mens'
          ? "MEN'S COLLECTION"
          : slugs[0] === 'womens'
            ? "WOMEN'S COLLECTION"
            : slugs[0] === 'kids'
              ? "KID'S COLLECTION"
              : `${slugs[0].toUpperCase()} COLLECTION`;

      const categoryLabel = categorySlug
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      return {
        type: 'gender-category',
        label: categoryLabel,
        breadcrumb: [genderLabel, categoryLabel],
        gender,
        category: categorySlug,
      };
    }
  }

  return undefined;
}

/**
 * Generate all static params for the [...category] catch-all route.
 * Returns slug arrays for every valid route combination.
 */
export function getAllCategoryParams(): { category: string[] }[] {
  const params: { category: string[] }[] = [];

  // 1-segment routes: collections + genders
  for (const key of ROUTE_MAP.keys()) {
    params.push({ category: [key] });
  }

  // 2-segment routes: gender/category
  for (const key of NESTED_ROUTE_MAP.keys()) {
    params.push({ category: key.split('/') });
  }

  return params;
}

/**
 * Build the canonical path for a route (for <Link> hrefs).
 */
export function shopPath(
  ...segments: string[]
): string {
  if (segments.length === 0) return '/shop';
  return `/shop/${segments.join('/')}`;
}

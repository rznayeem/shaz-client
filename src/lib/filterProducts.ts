import type { Product } from '@/types/product';
import type { ProductGender } from '@/types/product';
import { priceRangeFilters, categoryFilters } from '@/data/filterData';

type SearchParams = { [key: string]: string | string[] | undefined };

function toArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function filterProducts<T extends Product>(
  products: T[],
  searchParams: SearchParams,
): T[] {
  if (!Array.isArray(products)) return [];
  let result = [...products];

  // Filter by collection (marketing label — many-to-many)
  const collections = toArray(searchParams.collection);
  if (collections.length > 0) {
    result = result.filter(p =>
      Array.isArray(p.collections) &&
      collections.some(c => p.collections.includes(c as any)),
    );
  }

  // Filter by category (gender:category pairs from the sidebar)
  const categories = toArray(searchParams.category);
  if (categories.length > 0) {
    result = result.filter(p => {
      return categories.some(cat => {
        if (cat.includes(':')) {
          const [gender, category] = cat.split(':');
          return p.gender === gender && p.category === category;
        }
        const genderGroup = categoryFilters.find(g => g.key === cat);
        if (genderGroup) {
          return p.gender === (cat as ProductGender);
        }
        return p.category === cat;
      });
    });
  }

  // Filter by price range preset
  const priceRangeLabel = searchParams.priceRange;
  if (typeof priceRangeLabel === 'string') {
    const range = priceRangeFilters.find(r => r.label === priceRangeLabel);
    if (range) {
      result = result.filter(p => {
        const price = Number(p.price) || 0;
        if (range.max === null) return price >= range.min;
        return price >= range.min && price < range.max;
      });
    }
  }

  // Filter by custom price min/max
  const priceMin = searchParams.priceMin ? Number(searchParams.priceMin) : null;
  const priceMax = searchParams.priceMax ? Number(searchParams.priceMax) : null;

  if (priceMin !== null && !isNaN(priceMin)) {
    result = result.filter(p => (Number(p.price) || 0) >= priceMin);
  }
  if (priceMax !== null && !isNaN(priceMax)) {
    result = result.filter(p => (Number(p.price) || 0) <= priceMax);
  }

  return result;
}

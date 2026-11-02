import { Suspense } from 'react';
import Link from 'next/link';
import Container from '@/components/global/Container';
import ShopFilters, { ShopFiltersFallback } from '@/components/ui/ShopFilters';
import ShopBreadcrumb from '@/components/ui/ShopBreadcrumb';
import type { Product } from '@/types/product';
import {
  collectionFilters,
  priceRangeFilters,
  buildDynamicCategoryFilters,
  type FilterGroup,
} from '@/data/filterData';
import { getCategoriesAction } from '@/actions/categoryActions';
import { getProductsAction } from '@/actions/productActions';

// ─── Compute counts server-side (zero client JS) ───────────────
function computeProductCounts(
  catFilters: FilterGroup[],
  products: Product[] = [],
): Record<string, number> {
  const safeProducts = Array.isArray(products) ? products : [];
  const counts: Record<string, number> = {};

  // Collection counts (products can be in multiple collections)
  collectionFilters.options.forEach(option => {
    counts[option.value] = safeProducts.filter(
      p =>
        Array.isArray(p?.collections) &&
        p.collections.includes(option.value as any),
    ).length;
  });

  // Category sub-filter counts (gender:category)
  catFilters.forEach(group => {
    // Gender-level count
    counts[group.key] = safeProducts.filter(
      p => p?.gender === group.key,
    ).length;

    // Sub-category counts within gender
    group.options.forEach(option => {
      counts[`${group.key}:${option.value}`] = safeProducts.filter(
        p => p?.gender === group.key && p?.category === option.value,
      ).length;
    });
  });

  // Price range counts
  priceRangeFilters.forEach(range => {
    counts[range.label] = safeProducts.filter(p => {
      const price = Number(p?.price) || 0;
      if (range.max === null) return price >= range.min;
      return price >= range.min && price < range.max;
    }).length;
  });

  return counts;
}

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categoriesRes, productsRes] = await Promise.all([
    getCategoriesAction({ isActive: true }),
    getProductsAction({ limit: 100 }),
  ]);
  const dbCategories = Array.isArray(categoriesRes?.data)
    ? categoriesRes.data
    : [];
  const dbProducts = Array.isArray(productsRes?.data) ? productsRes.data : [];

  const dynamicCategoryFilters = buildDynamicCategoryFilters(dbCategories);
  const productCounts = computeProductCounts(
    dynamicCategoryFilters,
    dbProducts,
  );

  return (
    <section className="pt-37 pb-section">
      <Container>
        {/* Dynamic Breadcrumb — reads pathname client-side */}
        <Suspense
          fallback={
            <nav className="flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[14px] mb-4 sm:mb-8 overflow-x-auto scrollbar-none whitespace-nowrap py-1">
              <Link
                href="/"
                className="text-paragraph hover:text-foreground transition-colors uppercase"
              >
                HOME
              </Link>
              <span className="text-paragraph">/</span>
              <span className="text-foreground font-medium uppercase">
                ALL PRODUCT
              </span>
            </nav>
          }
        >
          <ShopBreadcrumb />
        </Suspense>

        {/* Layout: Sidebar Filter + Product Grid */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-12 items-start">
          {/* Sidebar Filters — instant static feel via cached tags */}
          <Suspense
            fallback={
              <ShopFiltersFallback
                categoryFilters={dynamicCategoryFilters}
                dynamicCategoryFilters={dynamicCategoryFilters}
                productCounts={productCounts}
              />
            }
          >
            <ShopFilters
              categoryFilters={dynamicCategoryFilters}
              dynamicCategoryFilters={dynamicCategoryFilters}
              productCounts={productCounts}
            />
          </Suspense>

          {/* Product Grid Area — dynamic children */}
          <main className="flex-1 w-full min-w-0">{children}</main>
        </div>
      </Container>
    </section>
  );
}

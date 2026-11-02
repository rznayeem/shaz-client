import { notFound } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';
import { getProductsAction } from '@/actions/productActions';
import {
  getAllCategoryParams,
  resolveRoute,
} from '@/lib/shopRoutes';
import { filterProducts } from '@/lib/filterProducts';
import type { Product } from '@/types/product';

// ─── Static Generation ──────────────────────────────────────────
export function generateStaticParams() {
  return getAllCategoryParams();
}

// Allows dynamic on-demand rendering of categories created in the dashboard
export const dynamicParams = true;

// Enables Incremental Static Regeneration (1 hour)
export const revalidate = 3600;

// ─── Per-route SEO metadata ─────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string[] }>;
}) {
  const { category } = await params;
  const route = resolveRoute(category);

  if (!route) {
    return { title: 'Products | SHAZ' };
  }

  return {
    title: `${route.label} | SHAZ`,
    description: `Shop ${route.label} from SHAZ. 100% Pure Kashmiri Shawls, fast delivery across Bangladesh.`,
  };
}

// ─── Page Component ─────────────────────────────────────────────
export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category } = await params;
  const route = resolveRoute(category);

  if (!route) notFound();

  // Query database directly by collection, gender, or gender+category
  const queryParam = (() => {
    switch (route.type) {
      case 'collection':
        return { collection: route.collection };
      case 'gender':
        return { gender: route.gender };
      case 'gender-category':
        return { gender: route.gender, category: route.category };
    }
  })();

  const sp = await searchParams;
  const searchTerm =
    typeof sp.q === 'string'
      ? sp.q
      : typeof sp.search === 'string'
        ? sp.search
        : undefined;

  const { data: dbProducts = [] } = await getProductsAction({
    ...queryParam,
    limit: 100,
    searchTerm,
  });

  // Apply price filters from searchParams (if any)
  let products: Product[] = dbProducts;
  if (sp.priceRange || sp.priceMin || sp.priceMax) {
    products = filterProducts(products, {
      priceRange: sp.priceRange,
      priceMin: sp.priceMin,
      priceMax: sp.priceMax,
    });
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center px-4">
        <p className="text-[14px] sm:text-[16px] text-paragraph max-w-md">
          No products found in {route.label}. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-x-3.5 sm:gap-x-6 gap-y-6 sm:gap-y-10">
      {products.map((product: Product) => (
        <ProductCard key={product._id || product.id || product.slug} {...product} />
      ))}
    </div>
  );
}

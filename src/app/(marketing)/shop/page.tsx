import ProductCard from '@/components/ui/ProductCard';
import { getProductsAction } from '@/actions/productActions';
import { filterProducts } from '@/lib/filterProducts';
import type { Product } from '@/types/product';

export const metadata = {
  title: 'All Shawls & Products | SHAZ',
  description:
    'Browse the complete SHAZ Kashmiri Shawl collection. Filter by category, collection, and price range.',
};

export const revalidate = 3600; // 1 hour ISR

// ─── Shop Page — shows all products from database with optional price filtering ─
export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const searchTerm =
    typeof sp.q === 'string'
      ? sp.q
      : typeof sp.search === 'string'
        ? sp.search
        : undefined;

  const gender = typeof sp.gender === 'string' ? sp.gender : undefined;
  const category = typeof sp.category === 'string' ? sp.category : undefined;
  const collection = typeof sp.collection === 'string' ? sp.collection : undefined;

  const { data: dbProducts = [] } = await getProductsAction({
    limit: 100,
    searchTerm,
    gender,
    category,
    collection,
  });

  // Apply price filters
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
          No products match your filters. Try adjusting your selection.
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

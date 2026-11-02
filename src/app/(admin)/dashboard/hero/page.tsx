import { getHeroConfigAction } from '@/actions/heroActions';
import { getProductsAction } from '@/actions/productActions';
import { getCategoriesAction } from '@/actions/categoryActions';
import { HeroManager } from '@/components/dashboard/hero/hero-manager';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Hero & Showcase Banners | Admin Dashboard',
  description: 'Manage homepage hero carousel, product links, and category banners',
};

export default async function HeroPage() {
  const [heroRes, productsRes, categoriesRes] = await Promise.all([
    getHeroConfigAction(),
    getProductsAction({ limit: 100 }),
    getCategoriesAction(),
  ]);

  return (
    <HeroManager
      initialConfig={heroRes.data}
      products={productsRes.data || []}
      categories={categoriesRes.data || []}
    />
  );
}

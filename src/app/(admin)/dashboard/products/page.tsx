import Link from 'next/link';
import { Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import {
  ProductsTable,
  type ProductListItem,
} from '@/components/dashboard/products/products-table';
import { getProductsAction } from '@/actions/productActions';

export const dynamic = 'force-dynamic';

export default async function AllProductsPage() {
  const { data: products = [] } = await getProductsAction({ noCache: true, isPublished: 'all' });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground text-sm">
            Manage your product catalog. {products.length} total
            products.
          </p>
        </div>
        <Link
          href="/dashboard/products/new"
          className={buttonVariants()}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Link>
      </div>

      <ProductsTable products={products} />
    </div>
  );
}

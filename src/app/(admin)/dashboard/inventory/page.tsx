import { Package, AlertTriangle, PackageX, TrendingUp, Warehouse, DollarSign } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/stats-card';
import { InventoryPageClient } from './inventory-client';
import { getInventoryOverviewAction } from '@/actions/inventoryActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Inventory Management | Admin Dashboard',
  description: 'Track stock levels, manage inventory, and monitor stock movements',
};

export default async function InventoryPage() {
  const { data } = await getInventoryOverviewAction();

  const summary = data?.summary || {
    totalProducts: 0,
    totalStock: 0,
    totalInventoryValue: 0,
    totalRetailValue: 0,
    potentialProfit: 0,
    outOfStockCount: 0,
    lowStockCount: 0,
  };
  const products = data?.products || [];
  const lowStockProducts = data?.lowStockProducts || [];

  const formatCurrency = (value: number) =>
    `৳${value.toLocaleString('en-IN')}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
        <p className="text-muted-foreground text-sm">
          Track stock levels, manage restocking, and monitor inventory movements across your catalog.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatsCard
          title="Total Products"
          value={summary.totalProducts}
          description={`${summary.totalStock} total units`}
          icon={Package}
        />
        <StatsCard
          title="Low Stock"
          value={summary.lowStockCount}
          description="Products need restocking"
          icon={AlertTriangle}
        />
        <StatsCard
          title="Out of Stock"
          value={summary.outOfStockCount}
          description="Products unavailable"
          icon={PackageX}
        />
        <StatsCard
          title="Inventory Value"
          value={formatCurrency(summary.totalInventoryValue)}
          description="At cost price"
          icon={Warehouse}
        />
        <StatsCard
          title="Retail Value"
          value={formatCurrency(summary.totalRetailValue)}
          description="At selling price"
          icon={DollarSign}
        />
        <StatsCard
          title="Potential Profit"
          value={formatCurrency(summary.potentialProfit)}
          description="If all stock sold"
          icon={TrendingUp}
        />
      </div>

      {/* Client Components (Alerts, Table, Log) */}
      <InventoryPageClient
        products={products}
        lowStockProducts={lowStockProducts}
        outOfStockCount={summary.outOfStockCount}
      />
    </div>
  );
}

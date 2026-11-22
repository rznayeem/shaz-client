import Link from 'next/link';
import { Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { OrdersTable } from '@/components/dashboard/orders/orders-table';
import { OrderAnalyticsCards } from '@/components/dashboard/orders/order-analytics-cards';
import { getOrdersAction, getOrderStatsAction } from '@/actions/orderActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Orders | Admin Dashboard',
  description: 'Manage and process customer orders',
};

export default async function OrdersPage() {
  const [ordersRes, statsRes] = await Promise.all([
    getOrdersAction('limit=500&sort=-createdAt'),
    getOrderStatsAction(),
  ]);

  const orders = ordersRes.data || [];
  const totalOrdersCount = ordersRes.meta?.total ?? orders.length;
  const stats = statsRes.data || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground text-sm">
            Manage and track your customer orders. {totalOrdersCount} total orders recorded.
          </p>
        </div>
        <Link
          href="/dashboard/orders/new"
          className={buttonVariants()}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Order
        </Link>
      </div>

      {/* Live Order Analytics with Today vs All-Time KPI Toggle */}
      <OrderAnalyticsCards stats={stats} />

      {/* Orders Table with Status Workflow & Slide-Over Inspection Drawer */}
      <OrdersTable orders={orders} />
    </div>
  );
}

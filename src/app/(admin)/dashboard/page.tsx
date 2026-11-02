import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Truck,
  AlertTriangle,
  BarChart3,
  CreditCard,
} from 'lucide-react';
import { StatsCard } from '@/components/dashboard/stats-card';
import { RevenueChart } from '@/components/dashboard/analytics/revenue-chart';
import { OrderFunnel } from '@/components/dashboard/analytics/order-funnel';
import { TopProducts } from '@/components/dashboard/analytics/top-products';
import { RecentOrders } from '@/components/dashboard/analytics/recent-orders';
import { DistributionCard } from '@/components/dashboard/analytics/distribution-card';
import { getAnalyticsAction } from '@/actions/analyticsActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dashboard | SHAZ Admin',
  description: 'Business analytics overview — revenue, orders, products, and performance metrics',
};

export default async function DashboardPage() {
  const { data: analytics } = await getAnalyticsAction();

  const revenue = analytics?.revenue || {
    today: 0, todayOrders: 0,
    week: 0, weekOrders: 0,
    month: 0, monthOrders: 0,
    allTime: 0, allTimeOrders: 0,
    delivered: 0, deliveredOrders: 0,
  };
  const revenueTrend = analytics?.revenueTrend || [];
  const orderFunnel = analytics?.orderFunnel || { total: 0, pending: 0, confirmed: 0, processing: 0, shipped: 0, delivered: 0, returned: 0, cancelled: 0 };
  const topProducts = analytics?.topProducts || [];
  const paymentMethods = analytics?.paymentMethods || [];
  const orderSources = analytics?.orderSources || [];
  const avgOrderValue = analytics?.avgOrderValue || 0;
  const returnLoss = analytics?.returnLoss || { totalLoss: 0, count: 0 };
  const recentOrders = analytics?.recentOrders || [];

  const formatCurrency = (value: number) =>
    `৳${value.toLocaleString('en-IN')}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Business analytics and performance overview.
        </p>
      </div>

      {/* ─── Revenue KPI Cards ──────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Today's Revenue"
          value={formatCurrency(revenue.today)}
          description={`${revenue.todayOrders} orders today`}
          icon={DollarSign}
        />
        <StatsCard
          title="This Week"
          value={formatCurrency(revenue.week)}
          description={`${revenue.weekOrders} orders`}
          icon={TrendingUp}
        />
        <StatsCard
          title="This Month"
          value={formatCurrency(revenue.month)}
          description={`${revenue.monthOrders} orders`}
          icon={BarChart3}
        />
        <StatsCard
          title="All Time Revenue"
          value={formatCurrency(revenue.allTime)}
          description={`${revenue.allTimeOrders} total orders`}
          icon={Package}
        />
      </div>

      {/* ─── Secondary KPIs ─────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Delivered Revenue"
          value={formatCurrency(revenue.delivered)}
          description={`${revenue.deliveredOrders} delivered`}
          icon={Truck}
        />
        <StatsCard
          title="Avg. Order Value"
          value={formatCurrency(avgOrderValue)}
          description="Per active order"
          icon={CreditCard}
        />
        <StatsCard
          title="Return Loss"
          value={formatCurrency(returnLoss.totalLoss)}
          description={`${returnLoss.count} returned orders`}
          icon={AlertTriangle}
        />
        <StatsCard
          title="Active Pipeline"
          value={orderFunnel.pending + orderFunnel.confirmed + orderFunnel.processing + orderFunnel.shipped}
          description="Pending → Shipped"
          icon={ShoppingCart}
        />
      </div>

      {/* ─── Revenue Chart ──────────────────────────────────────── */}
      <RevenueChart data={revenueTrend} />

      {/* ─── Funnel + Top Products ──────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <OrderFunnel funnel={orderFunnel} />
        <TopProducts products={topProducts} />
      </div>

      {/* ─── Distribution + Recent Orders ───────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentOrders orders={recentOrders} />
        </div>
        <div className="space-y-4">
          <DistributionCard
            title="Payment Methods"
            items={paymentMethods.map((p: any) => ({
              label: p.method,
              count: p.count,
              revenue: p.revenue,
            }))}
          />
          <DistributionCard
            title="Order Sources"
            items={orderSources.map((s: any) => ({
              label: s.source,
              count: s.count,
              revenue: s.revenue,
            }))}
          />
        </div>
      </div>
    </div>
  );
}

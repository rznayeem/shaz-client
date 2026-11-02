import { Users, UserPlus, RefreshCcw, TrendingUp } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/stats-card';
import { CustomersTable } from '@/components/dashboard/customers/customers-table';
import { getCustomersAction, getCustomerAnalyticsAction } from '@/actions/customerActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Customers | Admin Dashboard',
  description: 'Customer relationship management — view customers, analytics, and risk profiles',
};

export default async function CustomersPage() {
  const [{ data: customers = [] }, { data: analytics }] = await Promise.all([
    getCustomersAction(),
    getCustomerAnalyticsAction(),
  ]);

  const repeatRate = analytics?.totalCustomers > 0
    ? Math.round(((analytics?.repeatCustomers || 0) / analytics.totalCustomers) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground text-sm">
          Customer management, lifetime value tracking, and risk analysis.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Customers"
          value={analytics?.totalCustomers || customers.length || 0}
          description="Unique buyers"
          icon={Users}
        />
        <StatsCard
          title="New This Month"
          value={analytics?.newThisMonth || 0}
          description="First-time buyers"
          icon={UserPlus}
        />
        <StatsCard
          title="Repeat Customers"
          value={analytics?.repeatCustomers || 0}
          description={`${repeatRate}% repeat rate`}
          icon={RefreshCcw}
        />
        <StatsCard
          title="Top Segments"
          value={analytics?.segmentation?.length || 0}
          description="Customer tiers"
          icon={TrendingUp}
        />
      </div>

      {/* Top Customers Preview */}
      {analytics?.topCustomers && analytics.topCustomers.length > 0 && (
        <div className="rounded-lg border p-4">
          <h3 className="text-sm font-semibold mb-3">Top Customers by Revenue</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.topCustomers.slice(0, 6).map((c: any, i: number) => (
              <div key={c.phone} className="flex items-center gap-3 rounded-md border px-3 py-2">
                <span className={`text-xs font-bold w-5 text-center ${
                  i === 0 ? 'text-amber-500' : i === 1 ? 'text-slate-400' : i === 2 ? 'text-amber-700' : 'text-muted-foreground'
                }`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{c.phone}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold tabular-nums">৳{c.totalSpent?.toLocaleString('en-IN')}</p>
                  <p className="text-[10px] text-muted-foreground">{c.totalOrders} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <CustomersTable customers={customers} />
    </div>
  );
}

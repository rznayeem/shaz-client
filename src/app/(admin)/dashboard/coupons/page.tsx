import Link from 'next/link';
import { Plus, Ticket, BarChart3, Hash } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { StatsCard } from '@/components/dashboard/stats-card';
import { CouponsTable } from '@/components/dashboard/coupons/coupons-table';
import { getCouponsAction, getCouponStatsAction } from '@/actions/couponActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Coupons | Admin Dashboard',
  description: 'Manage discount coupons and promotional codes',
};

export default async function CouponsPage() {
  const [{ data: coupons = [] }, { data: stats }] = await Promise.all([
    getCouponsAction(),
    getCouponStatsAction(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Coupons</h1>
          <p className="text-muted-foreground text-sm">
            Manage discount codes and promotional campaigns.
          </p>
        </div>
        <Link
          href="/dashboard/coupons/new"
          className={buttonVariants({ variant: 'default' })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Coupon
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard
          title="Total Coupons"
          value={stats?.total || 0}
          description={`${stats?.active || 0} active`}
          icon={Ticket}
        />
        <StatsCard
          title="Total Uses"
          value={stats?.totalUsed || 0}
          description="Times redeemed"
          icon={Hash}
        />
        <StatsCard
          title="Coupon Types"
          value={stats?.byType?.length || 0}
          description="Discount types in use"
          icon={BarChart3}
        />
      </div>

      <CouponsTable coupons={coupons} />
    </div>
  );
}

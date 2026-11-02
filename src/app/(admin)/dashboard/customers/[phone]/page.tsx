import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  ShoppingCart,
  DollarSign,
  Truck,
  AlertTriangle,
  Shield,
  ShieldOff,
  Calendar,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from '@/components/dashboard/stats-card';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getCustomerProfileAction } from '@/actions/customerActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Customer Profile | Admin Dashboard',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  CONFIRMED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PROCESSING:
    'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  SHIPPED:
    'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  DELIVERED:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  RETURNED:
    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ phone: string }>;
}) {
  const { phone } = await params;
  const { data } = await getCustomerProfileAction(decodeURIComponent(phone));
  if (!data) notFound();

  const { customer, orders, metrics } = data;

  const formatCurrency = (v: number) => `৳${v.toLocaleString('en-IN')}`;
  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/customers"
          className={buttonVariants({ variant: 'ghost', size: 'icon' })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {customer.name || 'Unknown Customer'}
            </h1>
            {customer.isBlocked && <Badge variant="destructive">Blocked</Badge>}
          </div>
          <p className="text-muted-foreground text-sm flex items-center gap-2 mt-0.5">
            <Phone className="h-3.5 w-3.5" /> {customer.phone}
            {customer.district && (
              <>
                <span>·</span>
                <MapPin className="h-3.5 w-3.5" /> {customer.district}
              </>
            )}
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Orders"
          value={metrics.totalOrders}
          description={`${metrics.deliveredCount} delivered`}
          icon={ShoppingCart}
        />
        <StatsCard
          title="Lifetime Value"
          value={formatCurrency(metrics.totalSpent)}
          description="Total spent (excl. cancelled)"
          icon={DollarSign}
        />
        <StatsCard
          title="Avg. Order Value"
          value={formatCurrency(metrics.avgOrderValue)}
          description="Per delivered order"
          icon={Truck}
        />
        <StatsCard
          title="Issues"
          value={metrics.cancelledCount + metrics.returnedCount}
          description={`${metrics.cancelledCount} cancelled, ${metrics.returnedCount} returned`}
          icon={AlertTriangle}
        />
      </div>

      {/* Customer Info + Risk */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="shadow-sm border-muted/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" /> Customer Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{customer.name || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phone</span>
              <span className="font-mono">{customer.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">District</span>
              <span>{customer.district || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">First Order</span>
              <span>
                {metrics.firstOrderDate
                  ? formatDate(metrics.firstOrderDate)
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Order</span>
              <span>
                {metrics.lastOrderDate
                  ? formatDate(metrics.lastOrderDate)
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span>
                {customer.isBlocked ? (
                  <Badge variant="destructive" className="text-[10px]">
                    <ShieldOff className="h-3 w-3 mr-1" /> Blocked
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="text-[10px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  >
                    <Shield className="h-3 w-3 mr-1" /> Active
                  </Badge>
                )}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-muted/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="h-4 w-4" /> Courier Risk
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Success Rate</span>
              <span
                className={`font-semibold ${
                  (customer.courierSuccessRate ?? 0) >= 80
                    ? 'text-green-600 dark:text-green-400'
                    : (customer.courierSuccessRate ?? 0) >= 50
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-red-600 dark:text-red-400'
                }`}
              >
                {customer.courierSuccessRate != null
                  ? `${customer.courierSuccessRate}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Parcels</span>
              <span>{customer.courierTotalParcels ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivered</span>
              <span>{customer.courierTotalDelivered ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cancelled</span>
              <span>{customer.courierTotalCancelled ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Data Source</span>
              <span className="capitalize">
                {customer.courierDataSource || '—'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Breakdown */}
        <Card className="shadow-sm border-muted/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Order Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No orders
              </p>
            ) : (
              <div className="space-y-2">
                {[
                  'DELIVERED',
                  'SHIPPED',
                  'PROCESSING',
                  'CONFIRMED',
                  'PENDING',
                  'CANCELLED',
                  'RETURNED',
                ].map(status => {
                  const count = orders.filter(
                    (o: any) => o.status === status,
                  ).length;
                  if (count === 0) return null;
                  const pct = (count / orders.length) * 100;
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{status}</span>
                        <span className="font-medium tabular-nums">
                          {count} ({pct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted/60 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${STATUS_COLORS[status]?.split(' ')[0] || 'bg-primary'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order History */}
      <Card className="shadow-sm border-muted/60">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Order History</CardTitle>
          <CardDescription>{orders.length} orders</CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No orders found.
            </p>
          ) : (
            <div className="space-y-2 max-h-100 overflow-y-auto">
              {orders.map((order: any) => (
                <Link
                  key={order._id}
                  href={`/dashboard/orders/edit/${order._id}`}
                  className="flex items-center gap-3 rounded-lg border px-3 py-2.5 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono text-muted-foreground">
                        {order.orderId}
                      </span>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] ${STATUS_COLORS[order.status] || ''}`}
                      >
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {order.items?.map((it: any) => it.title).join(', ')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold tabular-nums">
                      {formatCurrency(order.financials?.total || 0)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

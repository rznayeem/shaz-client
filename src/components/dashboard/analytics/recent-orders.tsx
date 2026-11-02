'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Clock } from 'lucide-react';

interface RecentOrder {
  _id: string;
  orderId: string;
  customer: { name: string; phone: string };
  financials: { total: number };
  status: string;
  source: string;
  createdAt: string;
  items: { title: string; quantity: number }[];
}

interface RecentOrdersProps {
  orders: RecentOrder[];
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  CONFIRMED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PROCESSING: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  SHIPPED: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  DELIVERED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  RETURNED: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export function RecentOrders({ orders }: RecentOrdersProps) {
  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  return (
    <Card className="shadow-sm border-muted/60">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <div>
            <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
            <CardDescription>Latest activity</CardDescription>
          </div>
        </div>
        <Link
          href="/dashboard/orders"
          className={buttonVariants({ variant: 'ghost', size: 'sm' })}
        >
          View All
        </Link>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
            No orders yet.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => {
              const itemsSummary = order.items.map(
                (it: any) => `${it.title}${it.quantity > 1 ? ` ×${it.quantity}` : ''}`
              ).join(', ');

              return (
                <Link
                  key={order._id}
                  href={`/dashboard/orders/edit/${order._id}`}
                  className="flex items-center gap-3 rounded-lg border px-3 py-2.5 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{order.customer.name}</p>
                      <span className="text-[10px] font-mono text-muted-foreground">{order.orderId}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{itemsSummary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className={`text-[10px] ${STATUS_COLORS[order.status] || ''}`}>
                      {order.status}
                    </Badge>
                    <div className="text-right">
                      <p className="text-xs font-semibold tabular-nums">৳{order.financials.total.toLocaleString('en-IN')}</p>
                      <p className="text-[10px] text-muted-foreground">{formatTime(order.createdAt)}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

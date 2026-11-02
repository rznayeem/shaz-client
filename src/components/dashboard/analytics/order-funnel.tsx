'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface OrderFunnelProps {
  funnel: {
    total: number;
    pending: number;
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
    returned: number;
    cancelled: number;
  };
}

const FUNNEL_STAGES = [
  { key: 'pending', label: 'Pending', color: 'bg-yellow-500' },
  { key: 'confirmed', label: 'Confirmed', color: 'bg-blue-500' },
  { key: 'processing', label: 'Processing', color: 'bg-indigo-500' },
  { key: 'shipped', label: 'Shipped', color: 'bg-violet-500' },
  { key: 'delivered', label: 'Delivered', color: 'bg-green-500' },
  { key: 'returned', label: 'Returned', color: 'bg-orange-500' },
  { key: 'cancelled', label: 'Cancelled', color: 'bg-red-500' },
] as const;

export function OrderFunnel({ funnel }: OrderFunnelProps) {
  const total = funnel.total || 1;
  const deliveryRate = funnel.total > 0
    ? Math.round((funnel.delivered / funnel.total) * 100)
    : 0;

  return (
    <Card className="shadow-sm border-muted/60">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">Order Funnel</CardTitle>
          <div className="text-xs text-muted-foreground">
            Delivery rate: <span className={`font-semibold ${deliveryRate >= 60 ? 'text-green-600 dark:text-green-400' : deliveryRate >= 40 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>{deliveryRate}%</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {FUNNEL_STAGES.map((stage) => {
            const count = funnel[stage.key as keyof typeof funnel] as number;
            const pct = total > 0 ? (count / total) * 100 : 0;

            return (
              <div key={stage.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{stage.label}</span>
                  <span className="font-medium tabular-nums">
                    {count} <span className="text-muted-foreground">({pct.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted/60 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stage.color} transition-all duration-500`}
                    style={{ width: `${Math.max(pct, count > 0 ? 2 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Total at bottom */}
        <div className="mt-4 pt-3 border-t flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total Orders</span>
          <span className="font-bold">{funnel.total}</span>
        </div>
      </CardContent>
    </Card>
  );
}

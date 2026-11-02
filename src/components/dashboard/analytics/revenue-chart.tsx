'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RevenueTrendEntry {
  date: string;
  revenue: number;
  orders: number;
}

interface RevenueChartProps {
  data: RevenueTrendEntry[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const maxRevenue = Math.max(...data.map(d => d.revenue), 1);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  const formatCurrency = (value: number) => {
    if (value >= 100000) return `৳${(value / 1000).toFixed(0)}K`;
    if (value >= 1000) return `৳${(value / 1000).toFixed(1)}K`;
    return `৳${value}`;
  };

  // Show last 14 days for readability
  const displayData = data.slice(-14);
  const totalRevenue = displayData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = displayData.reduce((sum, d) => sum + d.orders, 0);

  return (
    <Card className="shadow-sm border-muted/60">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">Revenue Trend</CardTitle>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>Last 14 days: <span className="font-medium text-foreground">{formatCurrency(totalRevenue)}</span></span>
            <span><span className="font-medium text-foreground">{totalOrders}</span> orders</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-1 h-[180px] pt-4">
          {displayData.map((entry, i) => {
            const heightPct = maxRevenue > 0 ? (entry.revenue / maxRevenue) * 100 : 0;
            const isToday = i === displayData.length - 1;

            return (
              <div
                key={entry.date}
                className="flex-1 flex flex-col items-center gap-1 group relative"
              >
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-10">
                  <div className="rounded-md bg-popover border shadow-md px-2.5 py-1.5 text-xs whitespace-nowrap">
                    <p className="font-medium">{formatDate(entry.date)}</p>
                    <p className="text-muted-foreground">{formatCurrency(entry.revenue)} · {entry.orders} orders</p>
                  </div>
                </div>

                {/* Bar */}
                <div className="w-full flex items-end justify-center" style={{ height: '150px' }}>
                  <div
                    className={`w-full max-w-[28px] rounded-t-sm transition-all duration-300 ${
                      isToday
                        ? 'bg-primary'
                        : entry.revenue > 0
                          ? 'bg-primary/40 hover:bg-primary/60'
                          : 'bg-muted/60'
                    }`}
                    style={{
                      height: `${Math.max(heightPct, entry.revenue > 0 ? 4 : 1)}%`,
                      minHeight: entry.revenue > 0 ? '4px' : '1px',
                    }}
                  />
                </div>

                {/* Label (show every other day) */}
                {(i % 2 === 0 || isToday) && (
                  <span className={`text-[9px] tabular-nums ${isToday ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                    {formatDate(entry.date).split(' ')[0]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

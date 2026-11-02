'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DistributionItem {
  label: string;
  count: number;
  revenue: number;
}

interface DistributionCardProps {
  title: string;
  items: DistributionItem[];
}

const LABEL_MAP: Record<string, string> = {
  COD: 'Cash on Delivery',
  BKASH: 'bKash',
  SSLCOMMERZ: 'SSLCommerz',
  NAGAD: 'Nagad',
  BANK_TRANSFER: 'Bank Transfer',
  WEB: 'Website',
  FACEBOOK: 'Facebook',
  WHATSAPP: 'WhatsApp',
  MANUAL: 'Manual Entry',
  PHONE: 'Phone Order',
  UNKNOWN: 'Unknown',
};

const COLORS = [
  'bg-primary',
  'bg-blue-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-rose-500',
  'bg-slate-400',
];

export function DistributionCard({ title, items }: DistributionCardProps) {
  const totalCount = items.reduce((sum, i) => sum + i.count, 0) || 1;

  return (
    <Card className="shadow-sm border-muted/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex items-center justify-center h-16 text-sm text-muted-foreground">
            No data
          </div>
        ) : (
          <>
            {/* Stacked bar */}
            <div className="flex h-3 w-full rounded-full overflow-hidden mb-4">
              {items.map((item, i) => {
                const pct = (item.count / totalCount) * 100;
                return (
                  <div
                    key={item.label}
                    className={`${COLORS[i % COLORS.length]} transition-all duration-500`}
                    style={{ width: `${Math.max(pct, 1)}%` }}
                    title={`${LABEL_MAP[item.label] || item.label}: ${item.count}`}
                  />
                );
              })}
            </div>

            {/* Legend */}
            <div className="space-y-2">
              {items.map((item, i) => {
                const pct = ((item.count / totalCount) * 100).toFixed(1);
                return (
                  <div key={item.label} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`h-2.5 w-2.5 rounded-sm ${COLORS[i % COLORS.length]}`} />
                      <span className="text-muted-foreground">
                        {LABEL_MAP[item.label] || item.label}
                      </span>
                    </div>
                    <span className="font-medium tabular-nums">{item.count} ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

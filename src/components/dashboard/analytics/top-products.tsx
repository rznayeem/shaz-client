'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy } from 'lucide-react';

interface TopProduct {
  title: string;
  totalRevenue: number;
  totalUnits: number;
  image?: string;
}

interface TopProductsProps {
  products: TopProduct[];
}

export function TopProducts({ products }: TopProductsProps) {
  const formatCurrency = (value: number) =>
    `৳${value.toLocaleString('en-IN')}`;

  const maxRevenue = Math.max(...products.map(p => p.totalRevenue), 1);

  return (
    <Card className="shadow-sm border-muted/60">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <CardTitle className="text-base font-semibold">Top Selling Products</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
            No sales data yet.
          </div>
        ) : (
          <div className="space-y-3">
            {products.slice(0, 8).map((product, i) => {
              const revPct = (product.totalRevenue / maxRevenue) * 100;

              return (
                <div key={product.title} className="flex items-center gap-3">
                  {/* Rank */}
                  <span className={`text-xs font-bold w-5 text-center tabular-nums ${
                    i === 0 ? 'text-amber-500' : i === 1 ? 'text-slate-400' : i === 2 ? 'text-amber-700' : 'text-muted-foreground'
                  }`}>
                    {i + 1}
                  </span>

                  {/* Image */}
                  <div className="relative h-8 w-8 overflow-hidden rounded bg-muted shrink-0">
                    {product.image ? (
                      <Image src={product.image} alt={product.title} fill className="object-cover" sizes="32px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">—</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.title}</p>
                    <div className="h-1.5 rounded-full bg-muted/60 mt-1 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary/50 transition-all duration-500"
                        style={{ width: `${revPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold tabular-nums">{formatCurrency(product.totalRevenue)}</p>
                    <Badge variant="secondary" className="text-[9px] mt-0.5">
                      {product.totalUnits} sold
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

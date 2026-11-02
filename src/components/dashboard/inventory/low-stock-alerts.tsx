'use client';

import { AlertTriangle, PackageX, Layers, Plus } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface LowStockProduct {
  _id: string;
  title: string;
  slug: string;
  sku?: string;
  image?: string;
  stock: number;
  lowStockThreshold?: number;
  price: number;
  category: string;
  variants?: {
    color: string;
    size: string;
    stock: number;
    sku?: string;
  }[];
}

interface LowStockAlertsProps {
  products: LowStockProduct[];
  outOfStockCount: number;
  onAdjustStock: (
    product: LowStockProduct,
    variant?: { color: string; size: string },
  ) => void;
}

export function LowStockAlerts({
  products,
  outOfStockCount,
  onAdjustStock,
}: LowStockAlertsProps) {
  if (products.length === 0 && outOfStockCount === 0) {
    return (
      <Card className="shadow-sm border-green-200 dark:border-green-900/40 bg-green-50/30 dark:bg-green-950/10">
        <CardContent className="flex items-center gap-3 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <span className="text-green-600 text-lg">✓</span>
          </div>
          <div>
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              All inventory levels healthy
            </p>
            <p className="text-xs text-green-600/70 dark:text-green-500/70">
              No products or individual variants require restocking
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-amber-200 dark:border-amber-900/40">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-100 dark:bg-amber-900/30">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">
              Inventory & Variant Stock Alerts
            </CardTitle>
            <CardDescription>
              {products.length} product{products.length !== 1 ? 's' : ''} with low or depleted variant stock · {outOfStockCount} completely out of stock
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {products.map(product => {
            const threshold = product.lowStockThreshold ?? 5;
            const urgency =
              product.stock <= Math.ceil(threshold / 2)
                ? 'critical'
                : 'warning';

            const lowOrZeroVariants = (product.variants || []).filter(
              v => v.stock <= threshold,
            );

            return (
              <div
                key={product._id}
                className="flex flex-col gap-2 rounded-lg border px-3 py-2.5 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {product.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge
                        variant={
                          urgency === 'critical' ? 'destructive' : 'secondary'
                        }
                        className="text-[10px]"
                      >
                        Total: {product.stock} units
                      </Badge>
                      {product.sku && (
                        <span className="text-[10px] text-muted-foreground font-mono">
                          SKU: {product.sku}
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground">
                        Threshold: {threshold}
                      </span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 h-7 text-xs"
                    onClick={() => onAdjustStock(product)}
                  >
                    Adjust Product
                  </Button>
                </div>

                {/* Specific Variant Stock Warning Pills */}
                {lowOrZeroVariants.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-border/40">
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1 mr-1">
                      <Layers className="h-3 w-3" />
                      Critical variants:
                    </span>
                    {lowOrZeroVariants.map((v, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          onAdjustStock(product, {
                            color: v.color,
                            size: v.size,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono border transition-all cursor-pointer hover:ring-2 hover:ring-primary/40 ${
                          v.stock === 0
                            ? 'bg-destructive/10 text-destructive border-destructive/30 font-semibold'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-300'
                        }`}
                        title={`Restock ${v.color} / ${v.size} (Current: ${v.stock})`}
                      >
                        <span>
                          {v.color} / {v.size}: {v.stock} left
                        </span>
                        <Plus className="h-2.5 w-2.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {outOfStockCount > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5">
              <PackageX className="h-4 w-4 text-destructive shrink-0" />
              <p className="text-xs text-destructive">
                <span className="font-semibold">
                  {outOfStockCount} product{outOfStockCount > 1 ? 's' : ''}
                </span>{' '}
                completely out of stock
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { getStockLogsAction } from '@/actions/inventoryActions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  RefreshCw,
  History,
  Package,
  Undo2,
  Pencil,
  ShoppingCart,
} from 'lucide-react';

interface StockLogEntry {
  _id: string;
  product?: {
    _id: string;
    title: string;
    slug: string;
    image?: string;
    stock?: number;
  };
  productTitle: string;
  productSku?: string;
  previousStock: number;
  newStock: number;
  change: number;
  type: string;
  reason?: string;
  orderId?: string;
  note?: string;
  performedBy?: string;
  createdAt: string;
}

const TYPE_CONFIG: Record<
  string,
  { label: string; icon: typeof ArrowDownCircle; color: string }
> = {
  ORDER_PLACED: {
    label: 'Order Placed',
    icon: ShoppingCart,
    color: 'text-blue-600 dark:text-blue-400',
  },
  ORDER_CANCELLED: {
    label: 'Order Cancelled',
    icon: Undo2,
    color: 'text-amber-600 dark:text-amber-400',
  },
  ORDER_RETURNED: {
    label: 'Order Returned',
    icon: Undo2,
    color: 'text-orange-600 dark:text-orange-400',
  },
  MANUAL_ADJUSTMENT: {
    label: 'Manual Adjustment',
    icon: Pencil,
    color: 'text-violet-600 dark:text-violet-400',
  },
  RESTOCK: {
    label: 'Restock',
    icon: Package,
    color: 'text-green-600 dark:text-green-400',
  },
  PRODUCT_EDIT: {
    label: 'Product Edit',
    icon: Pencil,
    color: 'text-slate-600 dark:text-slate-400',
  },
};

export function StockMovementLog() {
  const [logs, setLogs] = useState<StockLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('sort', '-createdAt');
      params.append('limit', '50');
      if (typeFilter !== 'all') {
        params.append('type', typeFilter);
      }
      const res = await getStockLogsAction(params.toString());
      if (res.success) {
        setLogs(res.data);
      }
      setLoading(false);
    };
    fetchLogs();
  }, [typeFilter, refreshKey]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Card className="shadow-sm border-muted/60">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted/50">
              <History className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">
                Stock Movement Log
              </CardTitle>
              <CardDescription>
                Recent inventory changes and audit trail
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={typeFilter}
              onValueChange={v => {
                if (v) setTypeFilter(v);
              }}
            >
              <SelectTrigger className="w-42.5 h-8 text-xs">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="ORDER_PLACED">Order Placed</SelectItem>
                <SelectItem value="ORDER_CANCELLED">Order Cancelled</SelectItem>
                <SelectItem value="ORDER_RETURNED">Order Returned</SelectItem>
                <SelectItem value="RESTOCK">Restock</SelectItem>
                <SelectItem value="MANUAL_ADJUSTMENT">
                  Manual Adjustment
                </SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setRefreshKey(k => k + 1)}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && logs.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <div className="flex flex-col items-center gap-2">
              <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                Loading stock logs...
              </p>
            </div>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <p className="text-sm text-muted-foreground">
              No stock movements recorded yet.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-112.5 overflow-y-auto pr-1">
            {logs.map(log => {
              const config = TYPE_CONFIG[log.type] || TYPE_CONFIG.PRODUCT_EDIT;
              const Icon = config.icon;
              const isPositive = log.change > 0;

              return (
                <div
                  key={log._id}
                  className="flex items-start gap-3 rounded-lg border px-3 py-2.5 hover:bg-muted/20 transition-colors"
                >
                  <div className={`mt-0.5 ${config.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium truncate">
                        {log.productTitle}
                      </p>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {config.label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="tabular-nums">
                        {log.previousStock} → {log.newStock}
                      </span>
                      <span
                        className={`font-medium tabular-nums ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                      >
                        {isPositive ? '+' : ''}
                        {log.change}
                      </span>
                      {log.orderId && (
                        <span className="font-mono">{log.orderId}</span>
                      )}
                    </div>
                    {(log.reason || log.note) && (
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                        {log.reason}
                        {log.note ? ` — ${log.note}` : ''}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div
                      className={`flex items-center gap-0.5 text-sm font-semibold tabular-nums ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                    >
                      {isPositive ? (
                        <ArrowUpCircle className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDownCircle className="h-3.5 w-3.5" />
                      )}
                      {Math.abs(log.change)}
                    </div>
                    <span className="text-[10px] text-muted-foreground w-14 text-right">
                      {formatDate(log.createdAt)}
                    </span>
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

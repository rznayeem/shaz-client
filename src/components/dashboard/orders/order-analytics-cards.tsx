'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  RotateCcw,
  TrendingUp,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import { OrderAnalyticsStats } from '@/actions/orderActions';
import { cn } from '@/lib/utils';

interface OrderAnalyticsCardsProps {
  stats?: OrderAnalyticsStats | null;
}

export function OrderAnalyticsCards({ stats }: OrderAnalyticsCardsProps) {
  const [viewMode, setViewMode] = useState<'today' | 'allTime'>('today');

  // Fallback default stats if none provided
  const safeStats: OrderAnalyticsStats = stats || {
    allTime: {
      total: 0,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      returned: 0,
      cancelled: 0,
      grossRevenue: 0,
      deliveredRevenue: 0,
      returnLoss: 0,
    },
    today: {
      total: 0,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      returned: 0,
      cancelled: 0,
      grossRevenue: 0,
      deliveredRevenue: 0,
      returnLoss: 0,
    },
  };

  const isToday = viewMode === 'today';
  const current = isToday ? safeStats.today : safeStats.allTime;
  const inFulfillmentCount = current.confirmed + current.processing + current.shipped;

  return (
    <div className="space-y-4">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-3.5 sm:p-4 rounded-xl border shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
              Order Performance & Logistics
              <Badge variant="outline" className="text-[10px] font-semibold py-0 uppercase">
                Live Insights
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              {isToday
                ? "Showing today's intake, active fulfillment, and settlement volume."
                : 'Showing all-time aggregate orders, revenue, and delivery performance.'}
            </p>
          </div>
        </div>

        {/* View Mode Toggle Button */}
        <div className="inline-flex items-center bg-muted/60 p-1 rounded-lg border border-border/60 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('today')}
            className={cn(
              'px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5',
              isToday
                ? 'bg-background text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Calendar className="w-3.5 h-3.5 text-primary" />
            Today
          </button>
          <button
            type="button"
            onClick={() => setViewMode('allTime')}
            className={cn(
              'px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5',
              !isToday
                ? 'bg-background text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-primary" />
            All Time
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Total Orders */}
        <Card className="shadow-2xs rounded-xl hover:border-foreground/30 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {isToday ? "Today's Orders" : 'Total Orders'}
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {current.total}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-xs text-muted-foreground">
                Gross: <strong className="text-foreground">Tk {current.grossRevenue.toLocaleString()}</strong>
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Pending Confirmation */}
        <Card className="shadow-2xs rounded-xl hover:border-amber-500/40 transition-all border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pending Verification
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {current.pending}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-xs text-muted-foreground">
                Awaiting customer call / verification
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Active Fulfillment */}
        <Card className="shadow-2xs rounded-xl hover:border-purple-500/40 transition-all border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              In Fulfillment
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Truck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-purple-600 dark:text-purple-400">
              {inFulfillmentCount}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted-foreground">
              <span>{current.confirmed} Confirmed</span>
              <span>•</span>
              <span>{current.shipped} In Transit</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Delivered Revenue */}
        <Card className="shadow-2xs rounded-xl hover:border-emerald-500/40 transition-all border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Delivered Orders
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {current.delivered}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-xs text-muted-foreground">
                Settled: <strong className="text-emerald-600 dark:text-emerald-400">Tk {current.deliveredRevenue.toLocaleString()}</strong>
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 5: Returns & Loss */}
        <Card className="shadow-2xs rounded-xl hover:border-rose-500/40 transition-all border-l-4 border-l-rose-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Returned Parcels
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <RotateCcw className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
              {current.returned}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-xs text-muted-foreground">
                Courier Loss: <strong className="text-rose-600 dark:text-rose-400">-Tk {current.returnLoss.toLocaleString()}</strong>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

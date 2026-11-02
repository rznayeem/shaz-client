'use client';

import { useState, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  DollarSign,
  TrendingUp,
  Package,
  ShoppingCart,
  Truck,
  RotateCcw,
  XCircle,
  Users,
  CreditCard,
  MapPin,
  Clock,
  Ticket,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Trophy,
  Download,
  Printer,
  Filter,
  AlertTriangle,
  Receipt,
  Scale,
  Minus,
  Equal,
  Sparkles,
  Layers,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DateRangePicker, DateRange } from '@/components/ui/date-range-picker';
import { BANGLADESH_DISTRICTS } from '@/data/bangladesh-geo';

// ─── Types ────────────────────────────────────────────────────────
export interface ReportsData {
  period: { startDate: string; endDate: string; label: string };
  filtersApplied?: {
    status?: string;
    source?: string;
    paymentMethod?: string;
    district?: string;
  };
  summary: {
    grossRevenue: number;
    netRevenue: number;
    totalCost: number;
    grossProfit: number;
    netProfit: number;
    profitMargin: number;
    netProfitMargin: number;
    totalOrders: number;
    totalUnits: number;
    totalDiscount: number;
    totalDeliveryCharge: number;
    returnDeliveryLoss: number;
    avgOrderValue: number;
    deliveredRevenue: number;
    deliveredCount: number;
    deliveryRate: number;
    cancelRate: number;
    returnRate: number;
  };
  growth: {
    revenue: number;
    profit: number;
    netProfit: number;
    orders: number;
  };
  dailyTrend: {
    date: string;
    orders: number;
    revenue: number;
    delivered: number;
    cancelled: number;
    returned: number;
  }[];
  monthlyTrend: {
    month: string;
    orders: number;
    revenue: number;
    delivered: number;
    cancelled: number;
    returned: number;
  }[];
  statusBreakdown: { status: string; count: number; revenue: number }[];
  topProducts: {
    title: string;
    revenue: number;
    cost: number;
    profit: number;
    margin: number;
    units: number;
    orders: number;
    image?: string;
  }[];
  districtRevenue: { district: string; orders: number; revenue: number }[];
  paymentBreakdown: { method: string; count: number; revenue: number }[];
  sourceBreakdown: { source: string; count: number; revenue: number }[];
  returnStats: { count: number; deliveryLoss: number; totalValue: number };
  cancelStats: { count: number; lostRevenue: number };
  hourlyDistribution: { hour: number; count: number }[];
  couponStats: {
    code: string;
    uses: number;
    totalDiscount: number;
    totalRevenue: number;
  }[];
  customerMetrics: {
    totalCustomers: number;
    repeatCustomers: number;
    repeatRate: number;
  };
}

export interface FilterState {
  status: string;
  source: string;
  paymentMethod: string;
  district: string;
  startDate: string;
  endDate: string;
}

interface ReportsClientProps {
  initialData: ReportsData | null;
  initialPeriod: string;
  initialFilters?: FilterState;
}

// ─── Helpers ──────────────────────────────────────────────────────
const formatCurrency = (v: number | undefined) =>
  `৳${(v || 0).toLocaleString('en-IN')}`;

const formatCompact = (v: number | undefined) => {
  const num = v || 0;
  if (num >= 100000) return `৳${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `৳${(num / 1000).toFixed(1)}K`;
  return `৳${num}`;
};

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses', dot: 'bg-muted-foreground' },
  { value: 'DELIVERED', label: 'Delivered', dot: 'bg-emerald-500' },
  { value: 'CONFIRMED', label: 'Confirmed', dot: 'bg-blue-500' },
  { value: 'PROCESSING', label: 'Processing', dot: 'bg-indigo-500' },
  { value: 'SHIPPED', label: 'Shipped', dot: 'bg-violet-500' },
  { value: 'PENDING', label: 'Pending', dot: 'bg-amber-500' },
  { value: 'RETURNED', label: 'Returned', dot: 'bg-orange-500' },
  { value: 'CANCELLED', label: 'Cancelled', dot: 'bg-rose-500' },
];

const SOURCE_OPTIONS = [
  { value: 'ALL', label: 'All Channels' },
  { value: 'WEB', label: 'Website Store' },
  { value: 'FACEBOOK', label: 'Facebook Page' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'MANUAL', label: 'Manual Order' },
  { value: 'PHONE', label: 'Phone Call' },
];

const PAYMENT_OPTIONS = [
  { value: 'ALL', label: 'All Payment Methods' },
  { value: 'COD', label: 'Cash on Delivery (COD)' },
  { value: 'BKASH', label: 'bKash Mobile' },
  { value: 'SSLCOMMERZ', label: 'SSLCommerz Gateway' },
  { value: 'NAGAD', label: 'Nagad Mobile' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-500',
  CONFIRMED: 'bg-blue-500',
  PROCESSING: 'bg-indigo-500',
  SHIPPED: 'bg-violet-500',
  DELIVERED: 'bg-emerald-500',
  RETURNED: 'bg-orange-500',
  CANCELLED: 'bg-rose-500',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
};

const PAYMENT_LABELS: Record<string, string> = {
  COD: 'Cash on Delivery',
  BKASH: 'bKash',
  SSLCOMMERZ: 'SSLCommerz',
  NAGAD: 'Nagad',
  BANK_TRANSFER: 'Bank Transfer',
  UNKNOWN: 'Unknown',
};

const SOURCE_LABELS: Record<string, string> = {
  WEB: 'Website',
  FACEBOOK: 'Facebook',
  WHATSAPP: 'WhatsApp',
  MANUAL: 'Manual',
  PHONE: 'Phone',
  UNKNOWN: 'Unknown',
};

// ─── Sub-Components ───────────────────────────────────────────────

function GrowthBadge({ value }: { value: number | undefined }) {
  if (value === undefined || value === 0)
    return (
      <span className="text-[11px] text-muted-foreground font-mono">—</span>
    );
  const isPositive = value > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-semibold font-mono px-1.5 py-0.5 rounded-md ${
        isPositive
          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
      }`}
    >
      {isPositive ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : (
        <ArrowDownRight className="h-3 w-3" />
      )}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  growth,
  isHero = false,
  variant = 'default',
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  growth?: number;
  isHero?: boolean;
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'indigo';
}) {
  const variantStyles = {
    default: 'text-foreground',
    success: 'text-emerald-600 dark:text-emerald-400',
    danger: 'text-rose-600 dark:text-rose-400',
    warning: 'text-amber-600 dark:text-amber-400',
    indigo: 'text-indigo-600 dark:text-indigo-400',
  };

  const iconBgStyles = {
    default: 'bg-muted/70 text-muted-foreground',
    success:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
    danger:
      'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
    warning:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
    indigo:
      'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20',
  };

  return (
    <Card
      className={`shadow-xs border transition-all hover:shadow-sm ${
        isHero
          ? 'border-emerald-500/30 bg-linear-to-br from-emerald-500/5 via-card to-card ring-1 ring-emerald-500/20'
          : 'border-border/60 bg-card hover:border-border'
      }`}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase">
              {title}
            </p>
            <p
              className={`text-2xl font-bold tracking-tight tabular-nums truncate ${variantStyles[variant]}`}
            >
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconBgStyles[variant]}`}
            >
              <Icon className="h-4.5 w-4.5" />
            </div>
            {growth !== undefined && <GrowthBadge value={growth} />}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Component ───────────────────────────────────────────────
export function ReportsClient({
  initialData,
  initialPeriod,
  initialFilters,
}: ReportsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activePeriod, setActivePeriod] = useState(initialPeriod);
  const [chartView, setChartView] = useState<'revenue' | 'orders'>('revenue');
  const [filters, setFilters] = useState<FilterState>({
    status: initialFilters?.status || 'ALL',
    source: initialFilters?.source || 'ALL',
    paymentMethod: initialFilters?.paymentMethod || 'ALL',
    district: initialFilters?.district || 'ALL',
    startDate: initialFilters?.startDate || '',
    endDate: initialFilters?.endDate || '',
  });

  const data = initialData;

  const buildQueryUrl = (periodVal: string, filterVals: FilterState) => {
    const params = new URLSearchParams();
    if (periodVal) params.set('period', periodVal);
    if (filterVals.startDate) params.set('startDate', filterVals.startDate);
    if (filterVals.endDate) params.set('endDate', filterVals.endDate);
    if (filterVals.status && filterVals.status !== 'ALL')
      params.set('status', filterVals.status);
    if (filterVals.source && filterVals.source !== 'ALL')
      params.set('source', filterVals.source);
    if (filterVals.paymentMethod && filterVals.paymentMethod !== 'ALL')
      params.set('paymentMethod', filterVals.paymentMethod);
    if (filterVals.district && filterVals.district !== 'ALL')
      params.set('district', filterVals.district);
    return `/dashboard/reports?${params.toString()}`;
  };

  const handleDateRangeApply = (range: DateRange) => {
    const updated = {
      ...filters,
      startDate: range.startDate,
      endDate: range.endDate,
    };
    const periodToSet = range.period || 'custom';
    setActivePeriod(periodToSet);
    setFilters(updated);
    startTransition(() => {
      router.push(buildQueryUrl(periodToSet, updated));
    });
  };

  const handleApplyFilter = (key: keyof FilterState, value: string) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    startTransition(() => {
      router.push(buildQueryUrl(activePeriod, updated));
    });
  };

  const handleResetFilters = () => {
    const defaultFilters: FilterState = {
      status: 'ALL',
      source: 'ALL',
      paymentMethod: 'ALL',
      district: 'ALL',
      startDate: '',
      endDate: '',
    };
    setFilters(defaultFilters);
    setActivePeriod('30d');
    startTransition(() => {
      router.push('/dashboard/reports?period=30d');
    });
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.status !== 'ALL') count++;
    if (filters.source !== 'ALL') count++;
    if (filters.paymentMethod !== 'ALL') count++;
    if (filters.district !== 'ALL') count++;
    if (activePeriod === 'custom' || (filters.startDate && filters.endDate))
      count++;
    return count;
  }, [filters, activePeriod]);

  // CSV Export handler
  const handleExportCSV = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      [
        'Report Period',
        `${data.period.startDate.slice(0, 10)} to ${data.period.endDate.slice(0, 10)}`,
      ],
      ['Gross Revenue (Sales)', data.summary.grossRevenue],
      ['Total Cost of Goods (COGS)', data.summary.totalCost],
      ['Gross Profit', data.summary.grossProfit],
      ['Gross Profit Margin %', `${data.summary.profitMargin}%`],
      ['Total Discounts Given', data.summary.totalDiscount],
      ['Courier Return Loss', data.summary.returnDeliveryLoss],
      ['Estimated Net Profit', data.summary.netProfit],
      ['Net Profit Margin %', `${data.summary.netProfitMargin}%`],
      ['Total Orders', data.summary.totalOrders],
      ['Total Units Sold', data.summary.totalUnits],
      ['Average Order Value (AOV)', data.summary.avgOrderValue],
      ['Delivered Orders Count', data.summary.deliveredCount],
      ['Delivered Revenue', data.summary.deliveredRevenue],
      ['Delivery Success Rate %', `${data.summary.deliveryRate}%`],
      ['Cancellation Rate %', `${data.summary.cancelRate}%`],
      ['Return Rate %', `${data.summary.returnRate}%`],
      ['Total Customers', data.customerMetrics.totalCustomers],
      ['Repeat Customers', data.customerMetrics.repeatCustomers],
      ['Repeat Customer Rate %', `${data.customerMetrics.repeatRate}%`],
      [],
      ['Monthly Performance Breakdown'],
      ['Month', 'Orders', 'Revenue', 'Delivered', 'Cancelled', 'Returned'],
      ...data.monthlyTrend.map(m => [
        m.month,
        m.orders,
        m.revenue,
        m.delivered,
        m.cancelled,
        m.returned,
      ]),
      [],
      ['Top Products by Revenue'],
      [
        'Product Title',
        'Revenue',
        'Cost',
        'Profit',
        'Margin %',
        'Units Sold',
        'Orders Count',
      ],
      ...data.topProducts.map(p => [
        p.title,
        p.revenue,
        p.cost,
        p.profit,
        `${p.margin}%`,
        p.units,
        p.orders,
      ]),
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      rows.map(e => e.map(x => `"${x}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `shaz_business_report_${activePeriod}_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-95 border border-dashed rounded-2xl bg-card/60 p-8 text-center max-w-md mx-auto my-12">
        <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-4">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="font-semibold text-lg text-foreground">
          Unable to load reports
        </h3>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
          The business intelligence query could not be completed. Please check
          your database connection or try refreshing.
        </p>
        <Button
          onClick={() => router.refresh()}
          variant="outline"
          size="sm"
          className="mt-5 gap-1.5"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Query
        </Button>
      </div>
    );
  }

  const s = data.summary;
  const g = data.growth;

  return (
    <div className="space-y-6 print:space-y-4">
      {/* ─── Modern Page Header & Global Actions ──────────────────── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between print:hidden">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              Reports & Business Intelligence
            </h1>
            <Badge
              variant="outline"
              className="text-[11px] font-mono tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            >
              Audited Ledger
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Real-time financial performance, profitability margins, courier
            delivery losses, and customer growth.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="text-xs gap-1.5 h-8.5 shadow-xs"
          >
            <Download className="h-3.5 w-3.5 text-muted-foreground" />
            Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="text-xs gap-1.5 h-8.5 shadow-xs"
          >
            <Printer className="h-3.5 w-3.5 text-muted-foreground" />
            Print Report
          </Button>
        </div>
      </div>

      {/* ─── Unified Executive Control Bar (Shadcn Date Range + Filters) ─── */}
      <Card className="shadow-xs border-border/70 bg-card/80 backdrop-blur-md print:hidden">
        <CardContent className="p-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* 1. Shadcn Date Range Picker (Star Component) */}
            <div className="flex items-center gap-1.5">
              <DateRangePicker
                startDate={
                  filters.startDate || data.period.startDate.slice(0, 10)
                }
                endDate={filters.endDate || data.period.endDate.slice(0, 10)}
                period={activePeriod}
                onApply={handleDateRangeApply}
                disabled={isPending}
              />
            </div>

            {/* Separator */}
            <div className="hidden sm:block h-5 w-px bg-border/80 my-auto" />

            {/* 2. Status Filter */}
            <Select
              value={filters.status}
              onValueChange={(val: any) => handleApplyFilter('status', val)}
              disabled={isPending}
            >
              <SelectTrigger className="h-8.5 text-xs w-35 bg-background/70 shadow-xs border-input">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(opt => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    <span className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                      <span>{opt.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 3. Acquisition Channel */}
            <Select
              value={filters.source}
              onValueChange={(val: any) => handleApplyFilter('source', val)}
              disabled={isPending}
            >
              <SelectTrigger className="h-8.5 text-xs w-35 bg-background/70 shadow-xs border-input">
                <SelectValue placeholder="Channel" />
              </SelectTrigger>
              <SelectContent>
                {SOURCE_OPTIONS.map(opt => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 4. Payment Method */}
            <Select
              value={filters.paymentMethod}
              onValueChange={(val: any) =>
                handleApplyFilter('paymentMethod', val)
              }
              disabled={isPending}
            >
              <SelectTrigger className="h-8.5 text-xs w-37.5 bg-background/70 shadow-xs border-input">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_OPTIONS.map(opt => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 5. District Filter */}
            <Select
              value={filters.district}
              onValueChange={(val: any) => handleApplyFilter('district', val)}
              disabled={isPending}
            >
              <SelectTrigger className="h-8.5 text-xs w-36.25 bg-background/70 shadow-xs border-input">
                <SelectValue placeholder="District" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="ALL" className="text-xs font-semibold">
                  All Districts
                </SelectItem>
                {BANGLADESH_DISTRICTS.map(d => (
                  <SelectItem key={d.id} value={d.name} className="text-xs">
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Reset / Clear Button */}
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                disabled={isPending}
                className="h-8.5 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5 transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
                <Badge
                  variant="secondary"
                  className="h-4.5 px-1.5 text-[10px] rounded-full font-mono"
                >
                  {activeFiltersCount}
                </Badge>
              </Button>
            )}

            {/* Pending State Indicator */}
            {isPending && (
              <div className="flex items-center gap-1.5 text-xs text-primary font-medium ml-auto animate-pulse">
                <RefreshCw className="h-3 w-3 animate-spin" />
                <span>Updating report...</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ─── Executive Summary: Primary Financials & Hero Profit ──── */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-primary" />
          Executive Performance Matrix
        </div>
        <div className="grid gap-3.5 grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Gross Revenue"
            value={formatCurrency(s.grossRevenue)}
            subtitle={`${s.totalOrders.toLocaleString()} orders · ${s.totalUnits.toLocaleString()} units`}
            icon={DollarSign}
            growth={g.revenue}
            variant="default"
          />
          <StatCard
            title="Cost of Goods (COGS)"
            value={formatCurrency(s.totalCost)}
            subtitle={`Wholesale product inventory costs`}
            icon={Package}
            variant="warning"
          />
          <StatCard
            title="Gross Profit"
            value={formatCurrency(s.grossProfit)}
            subtitle={`${s.profitMargin}% gross margin on catalogue`}
            icon={TrendingUp}
            growth={g.profit}
            variant="default"
          />
          <StatCard
            title="Net Profit (Bottom Line)"
            value={formatCurrency(s.netProfit)}
            subtitle={`${s.netProfitMargin}% net · After discount & return loss`}
            icon={Scale}
            growth={g.netProfit}
            isHero={true}
            variant={s.netProfit >= 0 ? 'success' : 'danger'}
          />
        </div>
      </div>

      {/* ─── Operational Health & Delivery Efficiency ─────────────── */}
      <div className="grid gap-3.5 grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Delivered Revenue"
          value={formatCurrency(s.deliveredRevenue)}
          subtitle={`${s.deliveredCount} parcels delivered (${s.deliveryRate}% success)`}
          icon={Truck}
          variant="success"
        />
        <StatCard
          title="Courier Return Loss"
          value={formatCurrency(s.returnDeliveryLoss)}
          subtitle={`${data.returnStats.count} returned parcels (${s.returnRate}% rate)`}
          icon={RotateCcw}
          variant="danger"
        />
        <StatCard
          title="Cancelled GMV"
          value={formatCurrency(data.cancelStats.lostRevenue)}
          subtitle={`${data.cancelStats.count} cancelled orders (${s.cancelRate}% rate)`}
          icon={XCircle}
          variant="danger"
        />
        <StatCard
          title="Average Order Value"
          value={formatCurrency(s.avgOrderValue)}
          subtitle={`${data.customerMetrics.repeatCustomers} repeat buyers (${data.customerMetrics.repeatRate}%)`}
          icon={Receipt}
          variant="indigo"
        />
      </div>

      {/* ─── Financial Waterfall: Profit & Loss (P&L) Ledger ───────── */}
      <Card className="shadow-xs border-border/70 overflow-hidden">
        <CardHeader className="py-3 px-4 border-b bg-muted/20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Receipt className="h-4 w-4 text-primary" />
                Audited Profit & Loss (P&L) Flow Ledger
              </CardTitle>
              <CardDescription className="text-xs">
                Audited step-by-step financial reconciliation from gross
                turnover to retained net profit.
              </CardDescription>
            </div>
            <Badge
              variant={s.netProfit >= 0 ? 'default' : 'destructive'}
              className="text-xs font-semibold self-start sm:self-auto"
            >
              {s.netProfit >= 0
                ? `Net Margin: ${s.netProfitMargin}% · Profitable`
                : `Net Margin: ${s.netProfitMargin}% · Operating at Loss`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-2.5">
            {/* Step 1: Gross Sales */}
            <div className="rounded-xl border border-border/70 p-3 bg-card space-y-1">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                1. Gross Sales
              </span>
              <p className="text-base font-bold text-foreground tabular-nums">
                {formatCurrency(s.grossRevenue)}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Product catalogue subtotal
              </p>
            </div>

            {/* Step 2: COGS */}
            <div className="rounded-xl border border-amber-500/20 p-3 bg-amber-500/5 space-y-1">
              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <Minus className="h-2.5 w-2.5" /> 2. Cost of Goods
              </span>
              <p className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                -{formatCurrency(s.totalCost)}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Inventory purchasing cost
              </p>
            </div>

            {/* Step 3: Gross Profit */}
            <div className="rounded-xl border border-border/80 p-3 bg-card space-y-1">
              <span className="text-[10px] font-semibold text-foreground uppercase tracking-wider flex items-center gap-1">
                <Equal className="h-2.5 w-2.5" /> 3. Gross Profit
              </span>
              <p className="text-base font-bold text-foreground tabular-nums">
                {formatCurrency(s.grossProfit)}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {s.profitMargin}% gross margin
              </p>
            </div>

            {/* Step 4: Discounts */}
            <div className="rounded-xl border border-rose-500/20 p-3 bg-rose-500/5 space-y-1">
              <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <Minus className="h-2.5 w-2.5" /> 4. Discounts Given
              </span>
              <p className="text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {s.totalDiscount > 0
                  ? `-${formatCurrency(s.totalDiscount)}`
                  : '৳0'}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Coupons & promo vouchers
              </p>
            </div>

            {/* Step 5: Courier Return Loss */}
            <div className="rounded-xl border border-rose-500/20 p-3 bg-rose-500/5 space-y-1">
              <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <Minus className="h-2.5 w-2.5" /> 5. Courier Return Loss
              </span>
              <p className="text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {s.returnDeliveryLoss > 0
                  ? `-${formatCurrency(s.returnDeliveryLoss)}`
                  : '৳0'}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Lost return shipping charges
              </p>
            </div>

            {/* Step 6: Net Operating Profit */}
            <div
              className={`rounded-xl border p-3 space-y-1 ${
                s.netProfit >= 0
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-rose-500/10 border-rose-500/40'
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                  s.netProfit >= 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                <Equal className="h-2.5 w-2.5" /> 6. Net Profit
              </span>
              <p
                className={`text-base font-extrabold tabular-nums ${
                  s.netProfit >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatCurrency(s.netProfit)}
              </p>
              <p className="text-[10px] font-medium text-muted-foreground">
                {s.netProfitMargin}% net retention
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ─── Interactive Trend Chart (Revenue vs Volume Toggle) ──── */}
      <Card className="shadow-xs border-border/70">
        <CardHeader className="py-3 px-4 border-b">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span>Performance Velocity & Daily Momentum</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Trajectory of sales turnover and order intake over the
                observation window.
              </CardDescription>
            </div>

            {/* Metric Toggle */}
            <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border/50 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartView('revenue')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  chartView === 'revenue'
                    ? 'bg-card text-foreground shadow-xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Revenue (৳)
              </button>
              <button
                type="button"
                onClick={() => setChartView('orders')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  chartView === 'orders'
                    ? 'bg-card text-foreground shadow-xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Orders (Count)
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 pb-4">
          {(() => {
            const displayData = data.dailyTrend.slice(-30);
            const isRevenue = chartView === 'revenue';
            const maxVal = Math.max(
              ...displayData.map(d => (isRevenue ? d.revenue : d.orders)),
              1,
            );
            const avgVal =
              displayData.length > 0
                ? Math.round(
                    displayData.reduce(
                      (acc, d) => acc + (isRevenue ? d.revenue : d.orders),
                      0,
                    ) / displayData.length,
                  )
                : 0;

            return (
              <div className="space-y-4">
                {/* Micro Stats Bar */}
                <div className="flex items-center justify-between text-xs text-muted-foreground px-1 pb-1 border-b border-border/40">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span>
                      Daily Average:{' '}
                      <strong className="text-foreground font-mono">
                        {isRevenue
                          ? formatCurrency(avgVal)
                          : `${avgVal} orders`}
                      </strong>
                    </span>
                  </span>
                  <span>
                    Peak Day:{' '}
                    <strong className="text-foreground font-mono">
                      {isRevenue ? formatCurrency(maxVal) : `${maxVal} orders`}
                    </strong>
                  </span>
                </div>

                {/* Histogram Visualizer */}
                <div className="flex items-end gap-0.75 h-47.5 pt-4">
                  {displayData.map((entry, i) => {
                    const currentVal = isRevenue ? entry.revenue : entry.orders;
                    const heightPct =
                      maxVal > 0 ? (currentVal / maxVal) * 100 : 0;
                    const isLast = i === displayData.length - 1;
                    const d = new Date(entry.date + 'T00:00:00');
                    const label = d.toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                    });

                    return (
                      <div
                        key={entry.date}
                        className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end"
                      >
                        {/* Hover Tooltip Card */}
                        <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                          <div className="rounded-xl bg-popover/95 backdrop-blur-md border border-border shadow-xl px-3 py-2 text-xs whitespace-nowrap space-y-1">
                            <p className="font-bold text-foreground border-b pb-1 text-[11px]">
                              {label}
                            </p>
                            <p className="text-primary font-bold">
                              {formatCurrency(entry.revenue)}
                            </p>
                            <p className="text-muted-foreground text-[10px]">
                              {entry.orders} total orders · {entry.delivered}{' '}
                              delivered
                            </p>
                            {entry.cancelled > 0 && (
                              <p className="text-rose-500 text-[10px]">
                                {entry.cancelled} cancelled
                              </p>
                            )}
                            {entry.returned > 0 && (
                              <p className="text-orange-500 text-[10px]">
                                {entry.returned} returned
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Bar */}
                        <div className="w-full flex items-end justify-center h-full">
                          <div
                            className={`w-full max-w-6 rounded-t-md transition-all duration-300 ${
                              isLast
                                ? 'bg-primary shadow-xs'
                                : currentVal > 0
                                  ? 'bg-primary/50 hover:bg-primary'
                                  : 'bg-muted/40'
                            }`}
                            style={{
                              height: `${Math.max(heightPct, currentVal > 0 ? 4 : 1)}%`,
                              minHeight: currentVal > 0 ? '4px' : '2px',
                            }}
                          />
                        </div>

                        {/* Axis Marker */}
                        {(i % 3 === 0 || isLast) && (
                          <span
                            className={`text-[9px] tabular-nums font-mono pt-1 ${
                              isLast
                                ? 'text-primary font-bold'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {label.split(' ')[0]}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* ─── Monthly Historical Ledger Table ──────────────────────── */}
      {data.monthlyTrend.length > 0 && (
        <Card className="shadow-xs border-border/70 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Monthly Performance Ledger
                </CardTitle>
                <CardDescription className="text-xs">
                  Month-over-month sales volumes, delivery conversion rates, and
                  return frequency.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b bg-muted/20">
                    <th className="text-left py-2.5 px-4 font-semibold text-muted-foreground">
                      Month
                    </th>
                    <th className="text-right py-2.5 px-3 font-semibold text-muted-foreground">
                      Orders
                    </th>
                    <th className="text-right py-2.5 px-3 font-semibold text-muted-foreground">
                      Gross Sales
                    </th>
                    <th className="text-right py-2.5 px-3 font-semibold text-muted-foreground">
                      Delivered
                    </th>
                    <th className="text-right py-2.5 px-3 font-semibold text-muted-foreground">
                      Cancelled
                    </th>
                    <th className="text-right py-2.5 px-3 font-semibold text-muted-foreground">
                      Returned
                    </th>
                    <th className="text-right py-2.5 px-4 font-semibold text-muted-foreground">
                      Success Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {data.monthlyTrend.map(m => {
                    const rate =
                      m.orders > 0
                        ? Math.round((m.delivered / m.orders) * 100)
                        : 0;
                    return (
                      <tr
                        key={m.month}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-medium text-foreground">
                          {m.month}
                        </td>
                        <td className="text-right py-2.5 px-3 tabular-nums font-mono">
                          {m.orders}
                        </td>
                        <td className="text-right py-2.5 px-3 tabular-nums font-semibold text-foreground">
                          {formatCurrency(m.revenue)}
                        </td>
                        <td className="text-right py-2.5 px-3 tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                          {m.delivered}
                        </td>
                        <td className="text-right py-2.5 px-3 tabular-nums text-rose-500 font-mono">
                          {m.cancelled}
                        </td>
                        <td className="text-right py-2.5 px-3 tabular-nums text-orange-500 font-mono">
                          {m.returned}
                        </td>
                        <td className="text-right py-2.5 px-4">
                          <span
                            className={`font-semibold tabular-nums font-mono px-2 py-0.5 rounded-md text-[11px] ${
                              rate >= 60
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : rate >= 40
                                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {rate}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ─── Fulfillment Funnel + Top Products ─────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Status Funnel */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold">
              Fulfillment Status Distribution
            </CardTitle>
            <CardDescription className="text-xs">
              Order conversion pipeline across current filtered lifecycle.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {data.statusBreakdown.map(item => {
              const total =
                data.statusBreakdown.reduce((a, b) => a + b.count, 0) || 1;
              const pct = (item.count / total) * 100;
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-sm ${STATUS_COLORS[item.status] || 'bg-gray-400'}`}
                      />
                      <span className="font-medium text-foreground">
                        {STATUS_LABELS[item.status] || item.status}
                      </span>
                    </div>
                    <span className="font-medium tabular-nums text-xs">
                      {item.count}{' '}
                      <span className="text-muted-foreground font-mono">
                        ({pct.toFixed(1)}%)
                      </span>{' '}
                      ·{' '}
                      <span className="text-foreground font-semibold">
                        {formatCompact(item.revenue)}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${STATUS_COLORS[item.status] || 'bg-gray-400'} transition-all duration-500`}
                      style={{
                        width: `${Math.max(pct, item.count > 0 ? 2 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  Top Grossing Catalogue Products
                </CardTitle>
                <CardDescription className="text-xs">
                  Best performing SKUs with recorded unit margin contributions.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {data.topProducts.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-xs text-muted-foreground">
                No product transactions recorded for this observation window.
              </div>
            ) : (
              <div className="space-y-3">
                {data.topProducts.slice(0, 8).map((product, i) => {
                  const maxRev = Math.max(
                    ...data.topProducts.map(p => p.revenue),
                    1,
                  );
                  const revPct = (product.revenue / maxRev) * 100;
                  return (
                    <div
                      key={product.title}
                      className="flex items-center gap-3"
                    >
                      <span
                        className={`text-xs font-mono font-bold w-5 text-center shrink-0 ${
                          i === 0
                            ? 'text-amber-500'
                            : i === 1
                              ? 'text-slate-400'
                              : i === 2
                                ? 'text-amber-700'
                                : 'text-muted-foreground'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <div className="relative h-9 w-9 overflow-hidden rounded-lg bg-muted border shrink-0">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.title}
                            fill
                            className="object-cover"
                            sizes="36px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">
                            —
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate text-foreground">
                          {product.title}
                        </p>
                        <div className="h-1.5 rounded-full bg-muted/60 mt-1 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary/60 transition-all duration-500"
                            style={{ width: `${revPct}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-foreground tabular-nums">
                          {formatCurrency(product.revenue)}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          {product.units} sold ·{' '}
                          <span
                            className={`font-semibold ${
                              product.margin >= 20
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : product.margin > 0
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-rose-500'
                            }`}
                          >
                            {product.margin}% margin
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ─── Geographic Revenue + Peak Ordering Hours ─────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* District Revenue */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary" />
              Regional Delivery Distribution (Districts)
            </CardTitle>
            <CardDescription className="text-xs">
              Top revenue delivery destinations across Bangladesh.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            {data.districtRevenue.length === 0 ? (
              <div className="flex items-center justify-center h-28 text-xs text-muted-foreground">
                No location data recorded.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.districtRevenue.slice(0, 8).map((d, i) => {
                  const maxRev = Math.max(
                    ...data.districtRevenue.map(x => x.revenue),
                    1,
                  );
                  const pct = (d.revenue / maxRev) * 100;
                  return (
                    <div key={d.district} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-4 text-right font-mono tabular-nums">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium truncate text-foreground">
                            {d.district}
                          </span>
                          <span className="tabular-nums font-mono text-muted-foreground text-[11px]">
                            {d.orders} orders · {formatCompact(d.revenue)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted/60 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-500/70 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Peak Ordering Hours */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              Peak Ordering Hours (24h Bangladesh Time)
            </CardTitle>
            <CardDescription className="text-xs">
              Hourly checkout distribution throughout the diurnal cycle.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            {(() => {
              const maxCount = Math.max(
                ...data.hourlyDistribution.map(h => h.count),
                1,
              );
              const peakHour = data.hourlyDistribution.reduce(
                (max, h) => (h.count > max.count ? h : max),
                { hour: 0, count: 0 },
              );

              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="text-muted-foreground">
                      Highest Customer Activity:
                    </span>
                    <span className="font-semibold text-foreground font-mono">
                      {peakHour.hour}:00 – {peakHour.hour + 1}:00 (
                      {peakHour.count} orders)
                    </span>
                  </div>

                  <div className="flex items-end gap-0.5 h-28.75 pt-2">
                    {data.hourlyDistribution.map(h => {
                      const hPct =
                        maxCount > 0 ? (h.count / maxCount) * 100 : 0;
                      const isPeak = h.hour === peakHour.hour && h.count > 0;
                      return (
                        <div
                          key={h.hour}
                          className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end"
                        >
                          <div className="absolute bottom-full mb-1 hidden group-hover:block z-30 pointer-events-none">
                            <div className="rounded-md bg-popover border border-border shadow-md px-2 py-1 text-[10px] whitespace-nowrap">
                              {h.hour}:00 — {h.count} orders
                            </div>
                          </div>
                          <div className="w-full flex items-end justify-center h-full">
                            <div
                              className={`w-full max-w-3 rounded-t-sm transition-all duration-300 ${
                                isPeak
                                  ? 'bg-primary'
                                  : h.count > 0
                                    ? 'bg-primary/40 hover:bg-primary/70'
                                    : 'bg-muted/30'
                              }`}
                              style={{
                                height: `${Math.max(hPct, h.count > 0 ? 5 : 2)}%`,
                              }}
                            />
                          </div>
                          {h.hour % 4 === 0 && (
                            <span className="text-[8px] text-muted-foreground tabular-nums font-mono pt-1">
                              {h.hour}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* ─── Tri-Panel: Payments, Traffic Channels, Promo Coupons ──── */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Payment Methods */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
              <CreditCard className="h-4 w-4 text-primary" />
              Payment Channels
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <DistributionList
              items={data.paymentBreakdown.map(p => ({
                label: PAYMENT_LABELS[p.method] || p.method,
                count: p.count,
                revenue: p.revenue,
              }))}
            />
          </CardContent>
        </Card>

        {/* Traffic Channels */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
              <ShoppingCart className="h-4 w-4 text-primary" />
              Acquisition Channels
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <DistributionList
              items={data.sourceBreakdown.map(s => ({
                label: SOURCE_LABELS[s.source] || s.source,
                count: s.count,
                revenue: s.revenue,
              }))}
            />
          </CardContent>
        </Card>

        {/* Promo Coupons */}
        <Card className="shadow-xs border-border/70">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
              <Ticket className="h-4 w-4 text-primary" />
              Promo & Voucher Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {data.couponStats.length === 0 ? (
              <div className="flex items-center justify-center h-28 text-xs text-muted-foreground">
                No promo codes redeemed during this period.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.couponStats.map(c => (
                  <div
                    key={c.code}
                    className="flex items-center justify-between text-xs border-b border-border/40 pb-2 last:border-0"
                  >
                    <div>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-mono tracking-wider font-semibold"
                      >
                        {c.code}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {c.uses} redemptions
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-rose-500 tabular-nums font-mono">
                        -{formatCurrency(c.totalDiscount)}
                      </p>
                      <p className="text-[10px] text-muted-foreground tabular-nums">
                        {formatCurrency(c.totalRevenue)} GMV
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ─── Distribution List Sub-Component ──────────────────────────────
const DIST_COLORS = [
  'bg-primary',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-rose-500',
  'bg-slate-400',
];

function DistributionList({
  items,
}: {
  items: { label: string; count: number; revenue: number }[];
}) {
  const total = items.reduce((s, i) => s + i.count, 0) || 1;

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-28 text-xs text-muted-foreground">
        No channel data available
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Segmented Bar */}
      <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-muted/50">
        {items.map((item, i) => {
          const pct = (item.count / total) * 100;
          return (
            <div
              key={item.label}
              className={`${DIST_COLORS[i % DIST_COLORS.length]} transition-all`}
              style={{ width: `${Math.max(pct, 1)}%` }}
              title={`${item.label}: ${item.count}`}
            />
          );
        })}
      </div>

      {/* Item List */}
      <div className="space-y-2">
        {items.map((item, i) => {
          const pct = ((item.count / total) * 100).toFixed(1);
          return (
            <div
              key={item.label}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <div
                  className={`h-2 w-2 rounded-sm ${DIST_COLORS[i % DIST_COLORS.length]}`}
                />
                <span className="text-muted-foreground font-medium">
                  {item.label}
                </span>
              </div>
              <span className="font-semibold text-foreground tabular-nums font-mono text-[11px]">
                {item.count}{' '}
                <span className="text-muted-foreground font-normal font-sans">
                  ({pct}%)
                </span>{' '}
                · {formatCompact(item.revenue)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Pencil,
  Trash2,
  Search,
  Eye,
  AlertCircle,
  Loader2,
  ChevronDown,
  RefreshCw,
  Truck,
  ExternalLink,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import { format, isToday, isYesterday, isAfter, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  OrderSourceBadge,
  ORDER_STATUSES,
  OrderStatus,
  getOrderStatusMeta,
} from './order-status-badge';
import { OrderDetailsDrawer } from './order-details-drawer';

import {
  updateOrderStatusAction,
  deleteOrderAction,
  dispatchOrderToCourierAction,
  syncOrderCourierStatusAction,
  syncAllActiveCouriersAction,
  getBatchCustomerFraudCheckAction,
} from '@/actions/orderActions';
import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableBody,
} from '@/components/ui/table';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface OrderListItem {
  _id: string;
  orderId: string;
  customer: {
    name: string;
    phone: string;
    address?: string;
    district?: string;
    upazila?: string;
  };
  items?: Array<{
    title: string;
    quantity: number;
    unitPrice: number;
    color?: string;
    size?: string;
    image?: string;
  }>;
  financials: {
    subtotal?: number;
    deliveryCharge?: number;
    discount?: number;
    total: number;
  };
  status:
    | 'PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'RETURNED'
    | 'CANCELLED';
  payment: {
    method: string;
    status: string;
    transactionId?: string;
  };
  source: string;
  courier?: {
    provider?: string;
    consignmentId?: string;
    trackingCode?: string;
    status?: string;
    isBooked?: boolean;
    deliveryFee?: number;
    codAmount?: number;
    error?: string;
  };
  createdAt: string;
  internalNotes?: string;
  customerNotes?: string;
}

interface OrdersTableProps {
  orders: OrderListItem[];
}

const STATUS_FILTERS = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'RETURNED',
  'CANCELLED',
] as const;

export function OrdersTable({ orders: initialOrders }: OrdersTableProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderListItem[]>(initialOrders);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<
    'ALL' | 'TODAY' | 'YESTERDAY' | 'LAST7DAYS'
  >('ALL');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<OrderListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [drawerOrder, setDrawerOrder] = useState<OrderListItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Courier state
  const [syncingOrderId, setSyncingOrderId] = useState<string | null>(null);
  const [isSyncingAll, setIsSyncingAll] = useState(false);

  // Delivery Success & Fraud Check Cache state
  const [fraudStats, setFraudStats] = useState<Record<string, any>>({});
  const [loadingPhones, setLoadingPhones] = useState<Record<string, boolean>>(
    {},
  );
  const attemptedPhonesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  // Compute status counts for badges
  const statusCounts = orders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const filtered = orders.filter(order => {
    const matchesFilter =
      activeFilter === 'ALL' ? true : order.status === activeFilter;

    let matchesDate = true;
    if (dateFilter === 'TODAY') {
      matchesDate = isToday(new Date(order.createdAt));
    } else if (dateFilter === 'YESTERDAY') {
      matchesDate = isYesterday(new Date(order.createdAt));
    } else if (dateFilter === 'LAST7DAYS') {
      matchesDate = isAfter(new Date(order.createdAt), subDays(new Date(), 7));
    }

    const matchesSearch =
      order.orderId.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.phone.includes(search) ||
      order.customer.name.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesDate && matchesSearch;
  });

  // Extract unique valid phones from current filtered orders
  const visiblePhones = useMemo(() => {
    return Array.from(
      new Set(
        filtered
          .map(o => (o.customer?.phone || '').replace(/\D/g, '').slice(-11))
          .filter(p => p.length === 11 && p.startsWith('01')),
      ),
    );
  }, [filtered]);

  const visiblePhonesKey = visiblePhones.slice().sort().join(',');

  // Batch fetch delivery success rate & courier fraud stats
  useEffect(() => {
    if (!visiblePhonesKey) return;
    const phones = visiblePhonesKey.split(',').filter(Boolean);
    const missing = phones.filter(
      p =>
        (!fraudStats[p] && !attemptedPhonesRef.current.has(p)) ||
        fraudStats[p]?.pendingFetch,
    );

    if (missing.length === 0) return;

    missing.forEach(p => attemptedPhonesRef.current.add(p));
    setLoadingPhones(prev => {
      const next = { ...prev };
      missing.forEach(p => (next[p] = true));
      return next;
    });

    getBatchCustomerFraudCheckAction(missing)
      .then(res => {
        if (res.success && res.data) {
          setFraudStats(prev => {
            const updated = { ...prev, ...res.data };
            Object.entries(res.data).forEach(
              ([phone, stats]: [string, any]) => {
                if (stats.failed || stats.pendingFetch) {
                  attemptedPhonesRef.current.delete(phone);
                }
              },
            );
            return updated;
          });
        } else {
          missing.forEach(p => attemptedPhonesRef.current.delete(p));
        }
      })
      .catch(() => {
        missing.forEach(p => attemptedPhonesRef.current.delete(p));
      })
      .finally(() => {
        setLoadingPhones(prev => {
          const next = { ...prev };
          missing.forEach(p => (next[p] = false));
          return next;
        });
      });
  }, [visiblePhonesKey]);

  const handleStatusUpdate = async (
    id: string,
    newStatus: string,
    courierProvider?: 'STEADFAST' | 'PATHAO' | null,
    dispatchCourier: boolean = true,
  ) => {
    setIsUpdating(id);
    try {
      const payload: any = { status: newStatus };
      if (newStatus === 'CONFIRMED') {
        if (courierProvider) {
          payload.courierProvider = courierProvider;
        }
        payload.dispatchCourier = dispatchCourier;
      }

      const res = await updateOrderStatusAction(id, payload);
      if (res.success) {
        if (res.courierWarning) {
          toast.warning(res.courierWarning);
        } else {
          toast.success(res.message);
        }

        const courierData = res.courierInfo || (res as any).data?.courierInfo;
        const finalProvider = courierData?.provider || courierProvider || undefined;

        setOrders(prev =>
          prev.map(o =>
            o._id === id
              ? {
                  ...o,
                  status: newStatus as any,
                  ...(courierData
                    ? {
                        courier: {
                          ...o.courier,
                          provider: finalProvider || o.courier?.provider,
                          consignmentId: courierData.consignmentId,
                          trackingCode: courierData.trackingCode,
                          status:
                            courierData.courierStatus || courierData.status,
                          deliveryFee: courierData.deliveryFee,
                          isBooked: true,
                          error: undefined,
                        },
                      }
                    : {}),
                }
              : o,
          ),
        );
        setDrawerOrder(prev =>
          prev?._id === id
            ? {
                ...prev,
                status: newStatus as any,
                ...(courierData
                  ? {
                      courier: {
                        ...prev.courier,
                        provider: finalProvider || prev.courier?.provider,
                        consignmentId: courierData.consignmentId,
                        trackingCode: courierData.trackingCode,
                        status: courierData.courierStatus || courierData.status,
                        isBooked: true,
                        error: undefined,
                      },
                    }
                  : {}),
              }
            : prev,
        );
        router.refresh();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('Failed to update order status');
    } finally {
      setIsUpdating(null);
    }
  };

  const handleQuickBookCourier = async (
    orderId: string,
    provider: 'STEADFAST' | 'PATHAO' = 'STEADFAST',
  ) => {
    try {
      setSyncingOrderId(orderId);
      const providerName = provider === 'PATHAO' ? 'Pathao' : 'Steadfast';
      const loadingToast = toast.loading(
        `Booking parcel with ${providerName} Courier...`,
      );
      const res = await dispatchOrderToCourierAction(orderId, provider);
      if (res.success) {
        toast.success(
          res.message || `Parcel successfully booked with ${providerName}!`,
          {
            id: loadingToast,
          },
        );
        const consignment = res.data;
        const finalProvider = consignment?.provider || provider;
        setOrders(prev =>
          prev.map(o =>
            o._id === orderId
              ? {
                  ...o,
                  status: 'CONFIRMED',
                  courier: {
                    ...o.courier,
                    provider: finalProvider,
                    consignmentId: consignment?.consignmentId,
                    trackingCode: consignment?.trackingCode,
                    status: consignment?.courierStatus || 'in_review',
                    deliveryFee: consignment?.deliveryFee,
                    isBooked: true,
                    error: undefined,
                  },
                }
              : o,
          ),
        );
        if (drawerOrder?._id === orderId) {
          setDrawerOrder(prev =>
            prev
              ? {
                  ...prev,
                  status: 'CONFIRMED',
                  courier: {
                    ...prev.courier,
                    provider: finalProvider,
                    consignmentId: consignment?.consignmentId,
                    trackingCode: consignment?.trackingCode,
                    status: consignment?.courierStatus || 'in_review',
                    isBooked: true,
                    error: undefined,
                  },
                }
              : null,
          );
        }
      } else {
        toast.error(res.message || 'Failed to book courier parcel', {
          id: loadingToast,
        });
        setOrders(prev =>
          prev.map(o =>
            o._id === orderId
              ? {
                  ...o,
                  courier: {
                    ...o.courier,
                    error: res.message,
                  },
                }
              : o,
          ),
        );
      }
    } catch (e: any) {
      toast.error(e.message || 'Courier server connection error');
    } finally {
      setSyncingOrderId(null);
    }
  };

  const handleSyncAllCouriers = async () => {
    try {
      setIsSyncingAll(true);
      const loadingToast = toast.loading(
        'Syncing all active parcels with Steadfast...',
      );
      const res = await syncAllActiveCouriersAction();
      if (res.success) {
        toast.success(res.message || 'Shipments synced successfully', {
          id: loadingToast,
        });
        router.refresh();
      } else {
        toast.error(res.message || 'Shipment sync failed', {
          id: loadingToast,
        });
      }
    } catch {
      toast.error('Shipment sync connection failed');
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteOrderAction(orderToDelete._id);
      if (res.success) {
        toast.success(res.message || 'Order deleted successfully');
        setOrders(prev => prev.filter(o => o._id !== orderToDelete._id));
        setOrderToDelete(null);
        router.refresh();
      } else {
        toast.error(res.message || 'Failed to delete order');
      }
    } catch {
      toast.error('An error occurred while deleting order');
    } finally {
      setIsDeleting(false);
    }
  };

  const renderCourierSuccessRateBadge = (phone: string) => {
    const clean = (phone || '').replace(/\D/g, '').slice(-11);
    const stats = fraudStats[clean];
    const isLoading = loadingPhones[clean];

    if (isLoading && !stats) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground animate-pulse">
          ...
        </span>
      );
    }

    if (!stats) {
      return <span className="text-xs text-muted-foreground">—</span>;
    }

    if (stats.failed && (!stats.totalParcels || stats.totalParcels === 0)) {
      return (
        <span
          className="text-xs text-muted-foreground"
          title={stats.error || 'Courier data currently unavailable'}
        >
          —
        </span>
      );
    }

    const hasFraudAlert =
      Array.isArray(stats.fraudReports) && stats.fraudReports.length > 0;

    // New customer (0 parcels)
    if (stats.isNew || stats.totalParcels === 0) {
      return (
        <div
          className="flex items-center gap-1"
          title="No previous parcels found across courier networks (New Customer)"
        >
          <Badge
            variant="outline"
            className="text-[10px] font-semibold border-sky-300 bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-300 px-1.5 py-0"
          >
            🆕 New
          </Badge>
          {hasFraudAlert && (
            <span
              className="text-destructive animate-bounce"
              title={`Warning: ${stats.fraudReports.length} fraud report(s)!`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      );
    }

    const rate = stats.successRate ?? 0;
    let badgeClass: string;
    let riskIcon: string;

    if (rate >= 80) {
      badgeClass =
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      riskIcon = '✅';
    } else if (rate >= 50) {
      badgeClass =
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      riskIcon = '⚠️';
    } else {
      badgeClass =
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800';
      riskIcon = '🔴';
    }

    const tooltip = `Courier History (${stats.dataSource || 'Steadfast'}):\nSuccess Rate: ${rate}%\nTotal Parcels: ${stats.totalParcels}\nDelivered: ${stats.totalDelivered}\nCancelled/Returned: ${stats.totalCancelled}${
      hasFraudAlert ? `\n⚠️ Fraud Reports: ${stats.fraudReports.length}` : ''
    }${stats.fromCache ? '\n(Cached Data)' : ''}`;

    return (
      <div
        className="flex flex-col gap-0.5 items-start cursor-help"
        title={tooltip}
      >
        <div className="flex items-center gap-1">
          <Badge
            variant="outline"
            className={cn(
              'text-[11px] font-mono font-bold px-1.5 py-0',
              badgeClass,
            )}
          >
            {riskIcon} {rate}%
          </Badge>
          {hasFraudAlert && (
            <span
              className="text-destructive animate-bounce"
              title={`Warning: ${stats.fraudReports.length} fraud report(s)!`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <span className="text-[10px] text-muted-foreground font-mono">
          {stats.totalDelivered}/{stats.totalParcels} dlvd
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b pb-3">
        {STATUS_FILTERS.map(f => {
          const count = f === 'ALL' ? orders.length : statusCounts[f] || 0;
          const isActive = activeFilter === f;
          const meta = f !== 'ALL' ? getOrderStatusMeta(f) : null;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFilter(f)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {meta && (
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full shrink-0',
                    meta.dotClass,
                    isActive && 'ring-2 ring-primary-foreground/40',
                  )}
                />
              )}
              <span>
                {f === 'ALL'
                  ? 'All Orders'
                  : f.charAt(0) + f.slice(1).toLowerCase()}
              </span>
              <span
                className={cn(
                  'inline-flex items-center justify-center h-4 px-1.5 rounded-full text-[10px] font-semibold',
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-background text-muted-foreground',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Actions Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Order ID, Name or Phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={dateFilter}
            onValueChange={(val: any) => setDateFilter(val)}
          >
            <SelectTrigger className="w-[130px] h-9 text-xs">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" className="text-xs">
                All Time
              </SelectItem>
              <SelectItem value="TODAY" className="text-xs">
                Today
              </SelectItem>
              <SelectItem value="YESTERDAY" className="text-xs">
                Yesterday
              </SelectItem>
              <SelectItem value="LAST7DAYS" className="text-xs">
                Last 7 Days
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            disabled={isSyncingAll}
            onClick={handleSyncAllCouriers}
            className="h-9 text-xs border-amber-300 text-amber-900 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 shadow-xs transition-colors"
            title="Sync live status of all active dispatched parcels from Steadfast"
          >
            <RefreshCw
              className={cn(
                'w-3.5 h-3.5 mr-1.5 text-amber-600',
                isSyncingAll && 'animate-spin',
              )}
            />
            {isSyncingAll ? 'Syncing...' : 'Sync Couriers'}
          </Button>

          <div className="text-xs text-muted-foreground whitespace-nowrap pl-1">
            Showing {filtered.length} of {orders.length}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Success Rate</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Courier</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="h-6 w-6 text-muted-foreground/60" />
                    <p className="text-sm">
                      No orders found matching the filter.
                    </p>
                    {(search || activeFilter !== 'ALL') && (
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => {
                          setSearch('');
                          setActiveFilter('ALL');
                        }}
                      >
                        Reset filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map(order => (
                <TableRow key={order._id}>
                  <TableCell className="font-semibold text-primary">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOrder(order);
                        setIsDrawerOpen(true);
                      }}
                      className="hover:underline font-mono text-xs font-semibold text-primary text-left cursor-pointer"
                      title="Click to inspect order"
                    >
                      {order.orderId}
                    </button>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                    {format(new Date(order.createdAt), 'dd MMM yyyy')}
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex flex-col cursor-pointer group"
                      onClick={() => {
                        setDrawerOrder(order);
                        setIsDrawerOpen(true);
                      }}
                      title="Click to inspect order"
                    >
                      <span className="font-medium text-sm leading-tight group-hover:text-primary transition-colors">
                        {order.customer.name}
                      </span>
                      <span className="text-xs text-muted-foreground group-hover:text-foreground/80">
                        {order.customer.phone}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="align-middle">
                    {renderCourierSuccessRateBadge(order.customer.phone)}
                  </TableCell>
                  <TableCell>
                    <OrderSourceBadge source={order.source} />
                  </TableCell>
                  <TableCell className="font-semibold text-sm">
                    Tk {order.financials.total}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 items-start">
                      <PaymentStatusBadge
                        status={order.payment.status}
                        size="xs"
                      />
                      <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider">
                        {order.payment.method}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const currentMeta = getOrderStatusMeta(order.status);
                      return (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            disabled={isUpdating === order._id}
                            className={cn(
                              'cursor-pointer group outline-none select-none inline-flex items-center rounded-full transition-all duration-200',
                              isUpdating === order._id &&
                                'opacity-60 pointer-events-none',
                            )}
                            title="Click to update status"
                          >
                            <span
                              className={cn(
                                'text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 border shadow-2xs group-hover:ring-2 transition-all cursor-pointer',
                                currentMeta.badgeClass,
                                currentMeta.ringClass,
                              )}
                            >
                              {isUpdating === order._id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <span
                                  className={cn(
                                    'h-2 w-2 rounded-full shrink-0',
                                    currentMeta.dotClass,
                                  )}
                                />
                              )}
                              <span>{currentMeta.label}</span>
                              <ChevronDown className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity ml-0.5" />
                            </span>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="start"
                            className="w-64 p-1.5 shadow-lg border"
                          >
                            <DropdownMenuLabel className="text-[11px] font-bold uppercase tracking-wider px-2 py-1 text-muted-foreground">
                              Change Order Status
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="my-1" />
                            <div className="px-2 py-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              Active Pipeline
                            </div>
                            {(
                              [
                                'PENDING',
                                'CONFIRMED',
                                'PROCESSING',
                                'SHIPPED',
                                'DELIVERED',
                              ] as OrderStatus[]
                            ).map(st => {
                              const meta = ORDER_STATUSES[st];
                              const isCurrent = order.status === st;
                              const isBooked = Boolean(
                                (order.courier?.consignmentId && String(order.courier.consignmentId).trim()) ||
                                (order.courier?.trackingCode && String(order.courier.trackingCode).trim()),
                              );

                              if (st === 'CONFIRMED' && !isBooked) {
                                return (
                                  <div key={st} className="my-1 py-1 px-1 bg-muted/40 rounded-lg border border-border/60 space-y-1">
                                    <div className="px-1.5 pt-0.5 text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                                      Confirm & Auto-Dispatch
                                    </div>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleStatusUpdate(order._id, 'CONFIRMED', 'STEADFAST')
                                      }
                                      className="flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer hover:bg-amber-500/10 transition-colors"
                                    >
                                      <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                                            Confirm with Steadfast
                                          </span>
                                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold uppercase">
                                            COD
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground">
                                          Nationwide delivery
                                        </p>
                                      </div>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleStatusUpdate(order._id, 'CONFIRMED', 'PATHAO')
                                      }
                                      className="flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer hover:bg-rose-500/10 transition-colors"
                                    >
                                      <span className="h-2 w-2 rounded-full bg-red-600 shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                                            Confirm with Pathao
                                          </span>
                                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-bold uppercase">
                                            Express
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground">
                                          Fast express & city delivery
                                        </p>
                                      </div>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleStatusUpdate(order._id, 'CONFIRMED', null, false)
                                      }
                                      className="flex items-center gap-2 py-1 px-2 rounded-md cursor-pointer text-muted-foreground hover:text-foreground text-[11px]"
                                    >
                                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                                      <span>Confirm Only (No booking)</span>
                                    </DropdownMenuItem>
                                  </div>
                                );
                              }

                              return (
                                <DropdownMenuItem
                                  key={st}
                                  onClick={() =>
                                    handleStatusUpdate(order._id, st)
                                  }
                                  disabled={isCurrent}
                                  className={cn(
                                    'flex items-center gap-2.5 py-2 px-2 rounded-md cursor-pointer transition-colors',
                                    isCurrent && 'bg-accent/70 font-medium',
                                  )}
                                >
                                  <span
                                    className={cn(
                                      'h-2 w-2 rounded-full shrink-0',
                                      meta.dotClass,
                                    )}
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <span
                                        className={cn(
                                          'text-xs font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider',
                                          meta.badgeClass,
                                        )}
                                      >
                                        {meta.label}
                                      </span>
                                      {isCurrent && (
                                        <span className="text-[10px] text-muted-foreground uppercase font-bold">
                                          Current
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                                      {meta.description}
                                    </p>
                                  </div>
                                </DropdownMenuItem>
                              );
                            })}
                            <DropdownMenuSeparator className="my-1" />
                            <div className="px-2 py-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              Exceptions & Terminal
                            </div>
                            {(['RETURNED', 'CANCELLED'] as OrderStatus[]).map(
                              st => {
                                const meta = ORDER_STATUSES[st];
                                const isCurrent = order.status === st;
                                return (
                                  <DropdownMenuItem
                                    key={st}
                                    onClick={() =>
                                      handleStatusUpdate(order._id, st)
                                    }
                                    disabled={isCurrent}
                                    className={cn(
                                      'flex items-center gap-2.5 py-2 px-2 rounded-md cursor-pointer transition-colors',
                                      isCurrent && 'bg-accent/70 font-medium',
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        'h-2 w-2 rounded-full shrink-0',
                                        meta.dotClass,
                                      )}
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between">
                                        <span
                                          className={cn(
                                            'text-xs font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider',
                                            meta.badgeClass,
                                          )}
                                        >
                                          {meta.label}
                                        </span>
                                        {isCurrent && (
                                          <span className="text-[10px] text-muted-foreground uppercase font-bold">
                                            Current
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                                        {meta.description}
                                      </p>
                                    </div>
                                  </DropdownMenuItem>
                                );
                              },
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      );
                    })()}
                  </TableCell>
                  <TableCell className="align-middle">
                    {order.courier?.consignmentId ||
                    order.courier?.trackingCode ? (
                      (() => {
                        const isPathao = order.courier.provider === 'PATHAO';
                        const trackingUrl = isPathao
                          ? `https://hermes-merchant.pathao.com/tracking?consignment_id=${order.courier.trackingCode || order.courier.consignmentId}`
                          : `https://steadfast.com.bd/t/${order.courier.trackingCode || order.courier.consignmentId}`;
                        const badgeStyle = isPathao
                          ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                          : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800';
                        const dotColor = isPathao ? 'bg-red-600' : 'bg-amber-600';

                        return (
                          <div className="flex flex-col gap-1 items-start">
                            <a
                              href={trackingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border transition-colors ${badgeStyle}`}
                              title={`Track parcel on ${isPathao ? 'Pathao' : 'Steadfast'}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${dotColor} shrink-0`} />
                              <span className="truncate max-w-[85px]">
                                {order.courier.trackingCode ||
                                  `#${order.courier.consignmentId}`}
                              </span>
                              <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                            </a>
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                              <span>{isPathao ? 'Pathao' : 'Steadfast'}</span>
                              {order.courier.status && (
                                <>
                                  <span>•</span>
                                  <span>{order.courier.status}</span>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    ) : order.courier?.error ? (
                      <div className="flex flex-col gap-1">
                        <div
                          className="flex items-center gap-1 text-[11px] text-destructive font-medium"
                          title={order.courier.error}
                        >
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-[80px]">
                            Booking failed
                          </span>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            disabled={syncingOrderId === order._id}
                            className="inline-flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer text-left"
                          >
                            <span>{syncingOrderId === order._id ? 'Retrying...' : 'Retry Booking'}</span>
                            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-40 p-1">
                            <DropdownMenuItem
                              onClick={() => handleQuickBookCourier(order._id, 'STEADFAST')}
                              className="text-xs cursor-pointer gap-2 py-1.5"
                            >
                              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                              <span>Steadfast Courier</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleQuickBookCourier(order._id, 'PATHAO')}
                              className="text-xs cursor-pointer gap-2 py-1.5"
                            >
                              <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                              <span>Pathao Courier</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          disabled={syncingOrderId === order._id}
                          className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-md bg-muted text-foreground hover:bg-muted/80 border border-border transition-colors font-medium cursor-pointer"
                          title="Choose courier and book parcel"
                        >
                          <Truck className="w-3 h-3 text-muted-foreground shrink-0" />
                          <span>
                            {syncingOrderId === order._id
                              ? 'Booking...'
                              : 'Book Courier'}
                          </span>
                          <ChevronDown className="w-2.5 h-2.5 opacity-60 shrink-0" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-44 p-1">
                          <DropdownMenuItem
                            onClick={() => handleQuickBookCourier(order._id, 'STEADFAST')}
                            className="text-xs cursor-pointer gap-2 py-1.5"
                          >
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                            <div className="flex flex-col">
                              <span className="font-semibold">Steadfast Courier</span>
                              <span className="text-[10px] text-muted-foreground">Doorstep COD nationwide</span>
                            </div>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleQuickBookCourier(order._id, 'PATHAO')}
                            className="text-xs cursor-pointer gap-2 py-1.5"
                          >
                            <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                            <div className="flex flex-col">
                              <span className="font-semibold">Pathao Courier</span>
                              <span className="text-[10px] text-muted-foreground">Fast city & express delivery</span>
                            </div>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDrawerOrder(order);
                          setIsDrawerOpen(true);
                        }}
                        title="Quick View & Inspect"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      <Link
                        href={`/dashboard/orders/edit/${order._id}`}
                        className={buttonVariants({
                          variant: 'ghost',
                          size: 'icon',
                        })}
                        title="Edit Order"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => setOrderToDelete(order)}
                        title="Delete Order"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!orderToDelete}
        onOpenChange={open => !open && setOrderToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete Order #{orderToDelete?.orderId}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this order? This will soft delete
              the order and automatically restore the reserved inventory stock
              back to the products.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOrder}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Order'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Slide-over Order Details Inspection Drawer */}
      <OrderDetailsDrawer
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        order={drawerOrder}
        onStatusUpdate={handleStatusUpdate}
      />
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  ArrowLeft,
  User,
  MapPin,
  Truck,
  CreditCard,
  Box,
  Calendar,
  Printer,
  Trash2,
  CheckCircle2,
  Package,
  Send,
  XCircle,
  Phone,
  Loader2,
  Pencil,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Copy,
  AlertCircle,
  ShoppingBag,
  ChevronDown,
} from 'lucide-react';

import {
  updateOrderStatusAction,
  deleteOrderAction,
  getCustomerFraudCheckAction,
  syncOrderCourierStatusAction,
  dispatchOrderToCourierAction,
} from '@/actions/orderActions';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  OrderSourceBadge,
  ORDER_STATUSES,
  OrderStatus,
} from './order-status-badge';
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

interface OrderDetailsProps {
  order: any;
}

const ORDER_STEPS = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
];

export function OrderDetailsView({ order: initialOrder }: OrderDetailsProps) {
  const router = useRouter();
  const [order, setOrder] = useState(initialOrder);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Courier & Delivery Fraud intelligence states
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [fraudData, setFraudData] = useState<any | null>(null);
  const [isFraudLoading, setIsFraudLoading] = useState(false);
  const [isSyncingCourier, setIsSyncingCourier] = useState(false);
  const [isBookingCourier, setIsBookingCourier] = useState(false);

  useEffect(() => {
    if (!order?.customer?.phone) return;
    let isMounted = true;
    setIsFraudLoading(true);

    getCustomerFraudCheckAction(order.customer.phone)
      .then(res => {
        if (isMounted && res.success && res.data) {
          setFraudData(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsFraudLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [order?.customer?.phone]);

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleStatusChange = async (
    newStatus: string,
    courierProvider?: 'STEADFAST' | 'PATHAO' | null,
    dispatchCourier: boolean = true,
  ) => {
    setIsUpdating(true);
    try {
      const payload: any = { status: newStatus };
      if (newStatus === 'CONFIRMED') {
        if (courierProvider) payload.courierProvider = courierProvider;
        payload.dispatchCourier = dispatchCourier;
      }

      const res = await updateOrderStatusAction(order._id, payload);
      if (res.success) {
        if (res.courierWarning) {
          toast.warning(res.courierWarning);
        } else {
          toast.success(res.message || `Order marked as ${newStatus}`);
        }
        const courierData = res.courierInfo || (res as any).data?.courierInfo;
        const finalProvider = courierData?.provider || courierProvider || order.courier?.provider;
        setOrder((prev: any) => ({
          ...prev,
          status: newStatus,
          ...(courierData
            ? {
                courier: {
                  ...prev.courier,
                  provider: finalProvider,
                  consignmentId: courierData.consignmentId,
                  trackingCode: courierData.trackingCode,
                  status: courierData.courierStatus || courierData.status,
                  deliveryFee: courierData.deliveryFee,
                  isBooked: true,
                  error: undefined,
                },
              }
            : {}),
        }));
      } else {
        toast.error(res.message || 'Failed to update order status');
      }
    } catch {
      toast.error('An error occurred while updating status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResyncFraud = async () => {
    if (!order?.customer?.phone) return;
    try {
      setIsFraudLoading(true);
      const res = await getCustomerFraudCheckAction(order.customer.phone, true);
      if (res.success && res.data) {
        setFraudData(res.data);
        toast.success('Courier delivery records updated!');
      } else {
        toast.error(res.message || 'Failed to refresh records');
      }
    } catch {
      toast.error('Connection error refreshing courier records');
    } finally {
      setIsFraudLoading(false);
    }
  };

  const handleBookCourier = async (
    provider: 'STEADFAST' | 'PATHAO' = 'STEADFAST',
  ) => {
    if (!order?._id) return;
    try {
      setIsBookingCourier(true);
      const providerName = provider === 'PATHAO' ? 'Pathao' : 'Steadfast';
      const loadingToast = toast.loading(
        `Booking parcel with ${providerName} Courier...`,
      );
      const res = await dispatchOrderToCourierAction(order._id, provider);
      if (res.success) {
        toast.success(
          res.message || `Parcel successfully booked with ${providerName}!`,
          {
            id: loadingToast,
          },
        );
        const consignment = res.data;
        const finalProvider = consignment?.provider || provider;
        setOrder((prev: any) => ({
          ...prev,
          status: 'CONFIRMED',
          courier: {
            ...prev.courier,
            provider: finalProvider,
            consignmentId: consignment?.consignmentId,
            trackingCode: consignment?.trackingCode,
            status: consignment?.courierStatus || 'in_review',
            deliveryFee: consignment?.deliveryFee,
            isBooked: true,
            error: undefined,
          },
        }));
      } else {
        toast.error(res.message || 'Courier booking failed', {
          id: loadingToast,
        });
      }
    } catch (err: any) {
      toast.error(err.message || 'Courier server connection error');
    } finally {
      setIsBookingCourier(false);
    }
  };

  const handleSyncCourier = async () => {
    if (!order?._id) return;
    try {
      setIsSyncingCourier(true);
      const res = await syncOrderCourierStatusAction(order._id);
      if (res.success) {
        toast.success(res.message || 'Courier status synchronized');
        if (res.data) {
          setOrder((prev: any) => ({
            ...prev,
            status: res.data.orderStatus || prev.status,
            courier: {
              ...prev.courier,
              status: res.data.courierStatus || prev.courier?.status,
              lastSyncedAt: new Date(),
            },
          }));
        }
      } else {
        toast.error(res.message || 'Could not sync courier status');
      }
    } catch {
      toast.error('Courier sync failed');
    } finally {
      setIsSyncingCourier(false);
    }
  };

  const calculateOrderWeight = (items?: any[]) => {
    if (order.courier?.weight) return order.courier.weight;
    if (!items || items.length === 0) return 0.5;
    const total = items.reduce(
      (sum: number, item: any) => sum + (item.quantity || 1) * 0.45,
      0,
    );
    return Number(Math.max(0.5, total).toFixed(2));
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteOrderAction(order._id);
      if (res.success) {
        toast.success(res.message || 'Order deleted successfully');
        router.push('/dashboard/orders');
      } else {
        toast.error(res.message || 'Failed to delete order');
      }
    } catch {
      toast.error('An error occurred while deleting order');
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currentStepIndex = ORDER_STEPS.indexOf(order.status);
  const isTerminated =
    order.status === 'CANCELLED' || order.status === 'RETURNED';

  const courierStats = fraudData?.courierStats || fraudData;
  const storeStats = fraudData?.storeStats;
  const fraudStatus = fraudData?.fraudStatus || 'SAFE';
  const hasFraudReports =
    Array.isArray(courierStats?.fraudReports) &&
    courierStats.fraudReports.length > 0;

  return (
    <div className="flex-1 space-y-6">
      {/* Top Action Bar (hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/orders"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-2xl font-bold tracking-tight">
                Order #{order.orderNumber || order.orderId}
              </h2>
              <OrderStatusBadge status={order.status} size="sm" showDot />
              <OrderSourceBadge source={order.source} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              Placed on{' '}
              {format(new Date(order.createdAt), 'MMM dd, yyyy • hh:mm a')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="gap-1.5"
            title="Print packing slip or invoice"
          >
            <Printer className="h-4 w-4" />
            <span className="hidden sm:inline">Print Invoice</span>
          </Button>

          <Link
            href={`/dashboard/orders/edit/${order._id}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <Pencil className="h-4 w-4 mr-1.5" />
            <span>Edit</span>
          </Link>

          {/* Status Change Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={isUpdating}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'gap-1.5 cursor-pointer',
              )}
            >
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Change Status</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-64 p-1.5 shadow-lg border"
            >
              <DropdownMenuLabel className="text-[11px] font-bold uppercase tracking-wider px-2 py-1 text-muted-foreground">
                Move Order To
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-1" />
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
                        onClick={() => handleStatusChange('CONFIRMED', 'STEADFAST')}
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
                        onClick={() => handleStatusChange('CONFIRMED', 'PATHAO')}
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
                        onClick={() => handleStatusChange('CONFIRMED', null, false)}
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
                    onClick={() => handleStatusChange(st)}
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
              {(['RETURNED', 'CANCELLED'] as OrderStatus[]).map(st => {
                const meta = ORDER_STATUSES[st];
                const isCurrent = order.status === st;
                return (
                  <DropdownMenuItem
                    key={st}
                    onClick={() => handleStatusChange(st)}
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
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:bg-destructive/10"
            onClick={() => setShowDeleteModal(true)}
            title="Delete Order"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stepper Timeline (hidden on print) */}
      {!isTerminated && (
        <Card className="print:hidden">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between max-w-3xl mx-auto relative">
              {ORDER_STEPS.map((step, idx) => {
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div
                    key={step}
                    className="flex flex-col items-center relative z-10 text-center flex-1"
                  >
                    <div
                      className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                        isPassed
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted text-muted-foreground border-muted-foreground/30'
                      } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium capitalize ${
                        isPassed ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {step.toLowerCase()}
                    </span>
                  </div>
                );
              })}
              {/* Connector Bar */}
              <div className="absolute top-4.5 left-12 right-12 h-0.5 bg-muted z-0">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{
                    width: `${(Math.max(0, currentStepIndex) / (ORDER_STEPS.length - 1)) * 100}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Printable Invoice Header (Only visible on print) */}
      <div className="hidden print:block mb-8">
        <div className="flex justify-between items-start border-b pb-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">SHAZ</h1>
            <p className="text-xs text-gray-500">
              100% Pure Kashmiri Shawls &amp; Luxury Apparel
            </p>
            <p className="text-xs text-gray-500">
              Website: shazbd.com | Support: +880 1752-375728
            </p>
          </div>
          <div className="text-right">
            <h2 className="text-lg font-bold">INVOICE / PACKING SLIP</h2>
            <p className="text-xs font-mono">Invoice #: {order.orderId}</p>
            <p className="text-xs text-gray-500">
              Date: {format(new Date(order.createdAt), 'dd MMM yyyy')}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Courier Delivery Success & Fraud Intelligence Card (print:hidden) */}
      <div className="space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-600" />
              Customer Delivery Success & Fraud Intelligence
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-muted-foreground">
                All-time delivery and return history across courier networks in
                Bangladesh
              </p>
              {courierStats?.dataSource && (
                <Badge
                  variant="outline"
                  className="text-[9px] font-medium px-1.5 py-0 h-4 border-indigo-200 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-400 uppercase tracking-wider"
                >
                  {courierStats.dataSource}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={isFraudLoading}
              onClick={handleResyncFraud}
              className="text-xs h-8 border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 font-medium shrink-0 shadow-2xs"
              title="Force re-fetch courier fraud stats from Steadfast"
            >
              <RefreshCw
                className={cn(
                  'w-3.5 h-3.5 mr-1.5',
                  isFraudLoading && 'animate-spin',
                )}
              />
              {isFraudLoading ? 'Syncing...' : 'Resync Steadfast'}
            </Button>

            {isFraudLoading ? (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking...
              </span>
            ) : fraudStatus === 'RISK' ? (
              <Badge
                variant="destructive"
                className="text-xs uppercase font-bold gap-1 px-2.5 py-1"
              >
                <ShieldAlert className="h-3.5 w-3.5" /> High Return Risk
              </Badge>
            ) : fraudStatus === 'WARNING' ? (
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 text-xs uppercase font-bold gap-1 px-2.5 py-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Medium Risk
              </Badge>
            ) : (
              <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-xs uppercase font-bold gap-1 px-2.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Safe Buyer
              </Badge>
            )}
          </div>
        </div>

        {/* Fraud Alert Banner */}
        {hasFraudReports && (
          <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Alert: Customer has {courierStats.fraudReports.length} reported
                fraud record(s) on courier network!
              </span>
            </div>
            <div className="space-y-1 pl-6 text-xs">
              {courierStats.fraudReports.map((report: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-card p-2 rounded border border-destructive/20 text-foreground"
                >
                  {typeof report === 'string'
                    ? report
                    : report.report || report.note || JSON.stringify(report)}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4-Metric Grid Card */}
        <Card className="shadow-2xs border bg-linear-to-br from-indigo-50/20 via-card to-card rounded-xl overflow-hidden">
          <CardContent className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* 1. All-time Courier Success Rate */}
            <div className="space-y-1.5 p-3 rounded-lg bg-muted/50 border">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-semibold">
                  Courier Success Rate
                </span>
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              {courierStats ? (
                <div>
                  <div className="flex items-baseline gap-2">
                    <span
                      className={cn(
                        'text-2xl font-black font-mono',
                        courierStats.isNew || courierStats.totalParcels === 0
                          ? 'text-sky-600'
                          : (courierStats.successRate ?? 0) >= 80
                            ? 'text-emerald-600'
                            : (courierStats.successRate ?? 0) >= 50
                              ? 'text-amber-600'
                              : 'text-destructive',
                      )}
                    >
                      {courierStats.isNew || courierStats.totalParcels === 0
                        ? 'New'
                        : `${courierStats.successRate ?? 0}%`}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold"
                    >
                      {courierStats.isNew || courierStats.totalParcels === 0
                        ? 'No History'
                        : (courierStats.successRate ?? 0) >= 80
                          ? 'Reliable'
                          : (courierStats.successRate ?? 0) >= 50
                            ? 'Moderate'
                            : 'High Risk'}
                    </Badge>
                  </div>
                  {!courierStats.isNew && courierStats.totalParcels > 0 && (
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden mt-2">
                      <div
                        className={cn(
                          'h-full transition-all duration-500',
                          (courierStats.successRate ?? 0) >= 80
                            ? 'bg-emerald-500'
                            : (courierStats.successRate ?? 0) >= 50
                              ? 'bg-amber-500'
                              : 'bg-destructive',
                        )}
                        style={{
                          width: `${Math.min(100, Math.max(5, courierStats.successRate ?? 0))}%`,
                        }}
                      />
                    </div>
                  )}
                  {courierStats.fromCache && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Cached data
                    </p>
                  )}
                </div>
              ) : (
                <div className="h-8 flex items-center text-xs text-muted-foreground">
                  {isFraudLoading ? 'Loading...' : '—'}
                </div>
              )}
            </div>

            {/* 2. Total Delivered */}
            <div className="space-y-1.5 p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
              <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300">
                <span className="text-xs font-semibold">Delivered</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <p className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                {courierStats
                  ? `${courierStats.totalDelivered || 0}`
                  : isFraudLoading
                    ? '...'
                    : '0'}
              </p>
              <p className="text-[11px] text-emerald-600/80">
                Received parcels
              </p>
            </div>

            {/* 3. Total Cancelled */}
            <div className="space-y-1.5 p-3 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
              <div className="flex items-center justify-between text-destructive">
                <span className="text-xs font-semibold">Cancelled</span>
                <XCircle className="w-3.5 h-3.5 text-destructive" />
              </div>
              <p className="text-2xl font-black font-mono text-destructive">
                {courierStats
                  ? `${courierStats.totalCancelled || 0}`
                  : isFraudLoading
                    ? '...'
                    : '0'}
              </p>
              <p className="text-[11px] text-destructive/80">Returned/failed</p>
            </div>

            {/* 4. Total Parcels */}
            <div className="space-y-1.5 p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
              <div className="flex items-center justify-between text-indigo-800 dark:text-indigo-300">
                <span className="text-xs font-semibold">Total Parcels</span>
                <Package className="w-3.5 h-3.5 text-indigo-600" />
              </div>
              <p className="text-2xl font-black font-mono text-indigo-700 dark:text-indigo-400">
                {courierStats
                  ? `${courierStats.totalParcels || 0}`
                  : isFraudLoading
                    ? '...'
                    : '0'}
              </p>
              <p className="text-[11px] text-indigo-600/80">Lifetime booked</p>
            </div>
          </CardContent>

          {/* Store Internal History sub-bar */}
          {storeStats && (
            <div className="px-4 py-2.5 bg-muted/30 border-t flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
                <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                <span className="font-semibold text-foreground">
                  Our Store History:
                </span>
                <span>
                  Orders:{' '}
                  <strong className="font-mono text-foreground">
                    {storeStats.totalOrders}
                  </strong>
                </span>
                <span>•</span>
                <span>
                  Delivered:{' '}
                  <strong className="font-mono text-emerald-600">
                    {storeStats.delivered}
                  </strong>
                </span>
                <span>•</span>
                <span>
                  Cancelled:{' '}
                  <strong className="font-mono text-destructive">
                    {storeStats.cancelled}
                  </strong>
                </span>
                {storeStats.returned > 0 && (
                  <>
                    <span>•</span>
                    <span>
                      Returned:{' '}
                      <strong className="font-mono text-amber-600">
                        {storeStats.returned}
                      </strong>
                    </span>
                  </>
                )}
              </div>
              <div className="font-mono font-bold">
                {storeStats.successRate !== null ? (
                  <span>
                    Shop Success Rate:{' '}
                    <span
                      className={
                        storeStats.successRate >= 80
                          ? 'text-emerald-600'
                          : storeStats.successRate >= 50
                            ? 'text-amber-600'
                            : 'text-destructive'
                      }
                    >
                      {storeStats.successRate}%
                    </span>
                  </span>
                ) : (
                  <span className="text-sky-600">First Store Order</span>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Steadfast Courier Logistics & Parcel Tracking Card (print:hidden) */}
      <Card className="print:hidden border shadow-sm">
        <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="h-5 w-5 text-amber-600" />
              <span>
                {order.courier?.provider === 'PATHAO'
                  ? 'Pathao Courier Logistics & Parcel Tracking'
                  : order.courier?.provider === 'STEADFAST'
                    ? 'Steadfast Courier Logistics & Parcel Tracking'
                    : 'Courier Logistics & Parcel Tracking'}
              </span>
              {order.courier?.provider && (
                <Badge
                  variant="outline"
                  className={`text-[10px] font-bold tracking-wider uppercase ml-1 ${
                    order.courier.provider === 'PATHAO'
                      ? 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}
                >
                  {order.courier.provider}
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Automated courier parcel booking, live status synchronization, and tracking
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            {order.courier?.consignmentId || order.courier?.trackingCode ? (
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1 border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300"
                disabled={isSyncingCourier}
                onClick={handleSyncCourier}
              >
                {isSyncingCourier ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Sync Live Status
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    buttonVariants({ size: 'sm' }),
                    'h-8 text-xs gap-1.5 bg-foreground text-background hover:bg-foreground/90 shadow-xs cursor-pointer',
                  )}
                  disabled={isBookingCourier}
                >
                  {isBookingCourier ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Truck className="h-3.5 w-3.5" />
                  )}
                  <span>Book Courier</span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 p-1">
                  <DropdownMenuItem
                    onClick={() => handleBookCourier('STEADFAST')}
                    className="text-xs cursor-pointer gap-2 py-2"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <div className="flex flex-col">
                      <span className="font-semibold">Steadfast Courier</span>
                      <span className="text-[10px] text-muted-foreground">Doorstep COD nationwide</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleBookCourier('PATHAO')}
                    className="text-xs cursor-pointer gap-2 py-2"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0" />
                    <div className="flex flex-col">
                      <span className="font-semibold">Pathao Courier</span>
                      <span className="text-[10px] text-muted-foreground">Fast city & express delivery</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {order.courier?.error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center justify-between gap-2 text-xs text-destructive">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Booking Error:</strong> {order.courier.error}
                </span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    buttonVariants({ variant: 'destructive', size: 'sm' }),
                    'h-6 text-xs px-2 shrink-0 gap-1 cursor-pointer',
                  )}
                  disabled={isBookingCourier}
                >
                  <span>Retry Booking</span>
                  <ChevronDown className="h-2.5 w-2.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 p-1">
                  <DropdownMenuItem
                    onClick={() => handleBookCourier('STEADFAST')}
                    className="text-xs cursor-pointer gap-2 py-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <span>Steadfast Courier</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleBookCourier('PATHAO')}
                    className="text-xs cursor-pointer gap-2 py-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                    <span>Pathao Courier</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 p-4 rounded-xl bg-linear-to-br from-amber-50/20 via-card to-card border text-xs">
            {/* Consignment ID */}
            <div className="space-y-1">
              <p className="text-muted-foreground font-medium">
                Consignment ID
              </p>
              {order.courier?.consignmentId ? (
                <div className="flex items-center gap-1 font-mono font-bold text-foreground">
                  <span>#{order.courier.consignmentId}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={() =>
                      handleCopy(order.courier.consignmentId, 'Consignment ID')
                    }
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <p className="text-muted-foreground italic">Pending</p>
              )}
            </div>

            {/* Tracking Code */}
            <div className="space-y-1">
              <p className="text-muted-foreground font-medium">Tracking Code</p>
              {order.courier?.trackingCode ? (
                (() => {
                  const isPathao = order.courier.provider === 'PATHAO';
                  const trackingUrl = isPathao
                    ? `https://hermes-merchant.pathao.com/tracking?consignment_id=${order.courier.trackingCode || order.courier.consignmentId}`
                    : `https://steadfast.com.bd/t/${order.courier.trackingCode || order.courier.consignmentId}`;

                  return (
                    <div className="flex items-center gap-1.5 font-mono font-bold text-amber-700 dark:text-amber-400">
                      <span className="truncate max-w-27.5">
                        {order.courier.trackingCode}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={() =>
                          handleCopy(order.courier.trackingCode, 'Tracking Code')
                        }
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <a
                        href={trackingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-amber-600 hover:text-amber-800 dark:hover:text-amber-300 transition-colors"
                        title={`Live tracking on ${isPathao ? 'Pathao' : 'Steadfast Express'}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  );
                })()
              ) : (
                <p className="text-muted-foreground italic">Pending</p>
              )}
            </div>

            {/* Courier Status */}
            <div className="space-y-1">
              <p className="text-muted-foreground font-medium">
                Courier Status
              </p>
              <div>
                {order.courier?.status ? (
                  <Badge
                    variant="outline"
                    className="text-[11px] font-semibold uppercase bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300"
                  >
                    {order.courier.status}
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="text-[11px] text-muted-foreground border-border"
                  >
                    Not Booked
                  </Badge>
                )}
              </div>
            </div>

            {/* Fee & COD */}
            <div className="space-y-1">
              <p className="text-muted-foreground font-medium">
                Delivery Fee / COD
              </p>
              <p className="font-semibold text-foreground">
                Fee: Tk{' '}
                {order.courier?.deliveryFee ||
                  (order.customer?.district?.toLowerCase().includes('dhaka')
                    ? 70
                    : 130)}{' '}
                | COD: Tk{' '}
                {order.courier?.codAmount || order.financials?.total || 0}
              </p>
            </div>

            {/* Parcel Weight */}
            <div className="space-y-1">
              <p className="text-muted-foreground font-medium">Parcel Weight</p>
              <p className="font-semibold text-foreground flex items-center gap-1">
                <span className="text-amber-700 dark:text-amber-400 font-bold">
                  {calculateOrderWeight(order.items)} KG
                </span>
                <span className="text-[10px] text-muted-foreground">
                  (
                  {order.items?.reduce(
                    (s: number, i: any) => s + (i.quantity || 1),
                    0,
                  ) || 1}{' '}
                  items)
                </span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer & Address Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Customer Name</p>
                <p className="font-semibold mt-0.5">{order.customer.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone Number</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {order.customer.phone}
                  </a>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={() =>
                      handleCopy(order.customer.phone, 'Phone Number')
                    }
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="pt-2 text-xs text-muted-foreground flex items-center gap-2">
              <span>Channel:</span>
              <Badge variant="secondary" className="text-[10px] capitalize">
                {order.source?.toLowerCase() || 'web'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Shipping & Delivery
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Delivery Address
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs px-1.5 gap-1"
                  onClick={() =>
                    handleCopy(
                      `${order.customer.address}, ${[order.customer.upazila, order.customer.district].filter(Boolean).join(', ')}`,
                      'Address',
                    )
                  }
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </Button>
              </div>
              <p className="font-medium mt-0.5">{order.customer.address}</p>
              {(order.customer.upazila || order.customer.district) && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {order.customer.upazila && `${order.customer.upazila}, `}
                  {order.customer.district}
                </p>
              )}
            </div>

            {order.customerNotes && (
              <div className="p-2.5 bg-muted/50 rounded-md border text-xs">
                <span className="font-semibold block mb-0.5">
                  Customer Note:
                </span>
                {order.customerNotes}
              </div>
            )}

            {order.internalNotes && (
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 rounded-md text-xs print:hidden">
                <span className="font-semibold block mb-0.5">
                  Staff Internal Note:
                </span>
                {order.internalNotes}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Items Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Box className="h-4 w-4 text-primary" />
            Order Items ({order.items.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b text-xs text-muted-foreground">
                <tr className="text-left">
                  <th className="p-3">Product</th>
                  <th className="p-3 text-center">Unit Price</th>
                  <th className="p-3 text-center">Quantity</th>
                  <th className="p-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {order.items.map((item: any, idx: number) => (
                  <tr key={idx}>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-12 w-12 rounded object-cover border"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">
                            IMG
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-sm leading-tight">
                            {item.title}
                          </p>
                          <div className="text-xs text-muted-foreground flex gap-2 mt-1">
                            {item.color && <span>Color: {item.color}</span>}
                            {item.size && <span>Size: {item.size}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center text-muted-foreground">
                      Tk {item.unitPrice}
                    </td>
                    <td className="p-3 text-center font-medium">
                      x{item.quantity}
                    </td>
                    <td className="p-3 text-right font-semibold">
                      Tk {item.unitPrice * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Payment & Financials Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              Payment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Payment Method</span>
              <span className="font-semibold">{order.payment.method}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Payment Status</span>
              <PaymentStatusBadge
                status={order.payment.status}
                size="sm"
                showDot
              />
            </div>
            {order.payment.transactionId && (
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">
                  Transaction ID (TrxID)
                </span>
                <span className="font-mono text-xs">
                  {order.payment.transactionId}
                </span>
              </div>
            )}
            {order.payment.partialAmount && (
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Advance Paid</span>
                <span className="font-semibold text-green-600">
                  Tk {order.payment.partialAmount}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="h-4 w-4 text-primary" />
              Financial Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>Tk {order.financials.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Charge</span>
              <span>Tk {order.financials.deliveryCharge}</span>
            </div>
            {order.financials.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>- Tk {order.financials.discount}</span>
              </div>
            )}
            <Separator className="my-2" />
            <div className="flex justify-between items-center font-bold text-base">
              <span>Total Payable</span>
              <span className="text-primary text-xl">
                Tk {order.financials.total}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Printable Invoice Footer (Only visible on print) */}
      <div className="hidden print:block pt-8 text-center text-xs text-gray-500 border-t">
        <p>
          Thank you for choosing SHAZ! For any exchange or inquiry, please
          call our hotline.
        </p>
        <p className="mt-1">
          Generated electronically — Valid without signature.
        </p>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Order #{order.orderId}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this order? This action will
              soft-delete the record and restore inventory stock for the items.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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
    </div>
  );
}

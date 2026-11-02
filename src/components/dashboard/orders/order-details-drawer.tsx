'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  User,
  Phone,
  MapPin,
  Copy,
  Check,
  Truck,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ShoppingBag,
  CreditCard,
  Printer,
  Pencil,
  Loader2,
  Calendar,
  Package,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  OrderSourceBadge,
  ORDER_STATUSES,
  OrderStatus,
} from './order-status-badge';
import {
  getCustomerFraudCheckAction,
  syncOrderCourierStatusAction,
  dispatchOrderToCourierAction,
} from '@/actions/orderActions';
import { cn } from '@/lib/utils';

interface OrderDetailsDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order: any | null;
  onStatusUpdate?: (
    orderId: string,
    newStatus: string,
    courierProvider?: 'STEADFAST' | 'PATHAO' | null,
    dispatchCourier?: boolean,
  ) => Promise<void> | void;
}

export function OrderDetailsDrawer({
  isOpen,
  onOpenChange,
  order,
  onStatusUpdate,
}: OrderDetailsDrawerProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [fraudData, setFraudData] = useState<any | null>(null);
  const [isFraudLoading, setIsFraudLoading] = useState(false);
  const [isSyncingCourier, setIsSyncingCourier] = useState(false);
  const [isBookingCourier, setIsBookingCourier] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!isOpen || !order?.customer?.phone) {
      setFraudData(null);
      return;
    }

    let isMounted = true;
    setIsFraudLoading(true);

    getCustomerFraudCheckAction(order.customer.phone)
      .then(res => {
        if (isMounted && res.success && res.data) {
          setFraudData(res.data);
        }
      })
      .catch(() => {
        // silent fail on network check
      })
      .finally(() => {
        if (isMounted) setIsFraudLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, order?.customer?.phone]);

  if (!order) return null;

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleQuickStatusChange = async (newStatus: string) => {
    if (!onStatusUpdate || !order?._id) return;
    try {
      setIsUpdatingStatus(true);
      if (newStatus === 'CONFIRMED_STEADFAST') {
        await onStatusUpdate(order._id, 'CONFIRMED', 'STEADFAST', true);
      } else if (newStatus === 'CONFIRMED_PATHAO') {
        await onStatusUpdate(order._id, 'CONFIRMED', 'PATHAO', true);
      } else if (newStatus === 'CONFIRMED_MANUAL') {
        await onStatusUpdate(order._id, 'CONFIRMED', null, false);
      } else {
        if (newStatus === order.status) return;
        await onStatusUpdate(order._id, newStatus);
      }
    } catch {
      toast.error('Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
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
        toast.error(res.message || 'Failed to refresh courier records');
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
        if (onStatusUpdate) {
          // Notify table without re-triggering dispatch
          await onStatusUpdate(order._id, 'CONFIRMED', finalProvider, false);
        }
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

  const courierStats = fraudData?.courierStats || fraudData;
  const storeStats = fraudData?.storeStats;
  const fraudStatus = fraudData?.fraudStatus || 'SAFE';
  const hasFraudReports =
    Array.isArray(courierStats?.fraudReports) &&
    courierStats.fraudReports.length > 0;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-full! sm:max-w-2xl! md:max-w-3xl! lg:max-w-4xl! xl:max-w-5xl! data-[side=right]:max-w-full! data-[side=right]:sm:max-w-2xl! data-[side=right]:md:max-w-3xl! data-[side=right]:lg:max-w-4xl! data-[side=right]:xl:max-w-5xl! p-0 flex flex-col h-full max-h-screen border-l bg-background shadow-2xl overflow-hidden"
      >
        {/* Fixed Header */}
        <SheetHeader className="shrink-0 p-5 sm:px-6 sm:py-5 border-b bg-background/95 backdrop-blur-md z-10">
          <div className="flex items-center justify-between gap-4 pr-10">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <SheetTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                  Order #{order.orderNumber || order.orderId}
                </SheetTitle>
                <OrderStatusBadge
                  status={order.status}
                  size="sm"
                  showIcon
                  showDot
                />
                <OrderSourceBadge source={order.source} />
                <PaymentStatusBadge status={order.payment?.status} size="xs" />
              </div>
              <SheetDescription className="text-xs text-muted-foreground flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  Placed on{' '}
                  {order.createdAt
                    ? format(
                        new Date(order.createdAt),
                        'MMM dd, yyyy • hh:mm a',
                      )
                    : 'Recent'}
                </span>
                <span>•</span>
                <span className="font-medium text-foreground">
                  {order.items?.length || 0}{' '}
                  {order.items?.length === 1 ? 'item' : 'items'}
                </span>
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Content Body — 2-Column Responsive Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 scrollbar-thin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ══════════════════════════════════════════════════════
                LEFT COLUMN (7 cols): Items, Courier Logistics & Notes
               ══════════════════════════════════════════════════════ */}
            <div className="lg:col-span-7 space-y-6">
              {/* SECTION: Ordered Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <ShoppingBag className="h-4 w-4 text-primary" />
                    Ordered Items ({order.items?.length || 0})
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Subtotal:{' '}
                    <strong className="text-foreground">
                      Tk {order.financials?.subtotal || 0}
                    </strong>
                  </span>
                </div>

                <Card className="shadow-2xs border bg-card rounded-xl overflow-hidden">
                  <CardContent className="p-0 divide-y">
                    {order.items?.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3.5 sm:p-4 flex items-center gap-3.5 hover:bg-muted/20 transition-colors"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-14 h-16 object-cover rounded-lg border shrink-0 bg-muted shadow-2xs"
                          />
                        ) : (
                          <div className="w-14 h-16 rounded-lg border bg-muted flex items-center justify-center shrink-0 text-muted-foreground">
                            <Package className="h-6 w-6 stroke-1" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground line-clamp-1">
                            {item.title}
                          </p>
                          {item.sku && (
                            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                              SKU: {item.sku}
                            </p>
                          )}
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap text-xs text-muted-foreground">
                            {item.color && item.color !== 'Default' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted font-medium text-[11px] text-foreground">
                                Color: {item.color}
                              </span>
                            )}
                            {item.size && item.size !== 'Default' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted font-medium text-[11px] text-foreground">
                                Size: {item.size}
                              </span>
                            )}
                            <span className="text-muted-foreground text-xs ml-auto sm:ml-0">
                              Tk {item.unitPrice} × {item.quantity}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0 pl-2">
                          <span className="text-sm font-bold text-foreground">
                            Tk {item.unitPrice * item.quantity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* SECTION: Courier Logistics & Parcel Tracking */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-amber-600" />
                    <span>
                      {order.courier?.provider === 'PATHAO'
                        ? 'Pathao Courier Logistics & Tracking'
                        : order.courier?.provider === 'STEADFAST'
                          ? 'Steadfast Courier Logistics & Tracking'
                          : 'Courier Logistics & Tracking'}
                    </span>
                    {order.courier?.provider && (
                      <Badge
                        variant="outline"
                        className={`text-[9px] font-bold tracking-wider uppercase ml-1 ${
                          order.courier.provider === 'PATHAO'
                            ? 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        {order.courier.provider}
                      </Badge>
                    )}
                  </span>
                  <div className="flex items-center gap-2">
                    {order.courier?.consignmentId ||
                    order.courier?.trackingCode ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7.5 text-xs gap-1.5 border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300"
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
                            'h-7.5 text-xs gap-1.5 bg-foreground text-background hover:bg-foreground/90 shadow-xs cursor-pointer',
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
                </div>

                {/* Courier Error Banner if applicable */}
                {order.courier?.error && (
                  <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center justify-between gap-3 text-xs text-destructive">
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
                          'h-7 text-xs px-2.5 shrink-0 gap-1 cursor-pointer',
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

                <Card className="shadow-2xs border bg-linear-to-br from-amber-50/20 via-card to-card rounded-xl overflow-hidden">
                  <CardContent className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    {/* Consignment ID */}
                    <div className="space-y-1 p-2.5 rounded-lg bg-muted/40 border">
                      <p className="text-muted-foreground font-medium text-[11px]">
                        Consignment ID
                      </p>
                      {order.courier?.consignmentId ? (
                        <div className="flex items-center justify-between gap-1 font-mono font-bold text-foreground">
                          <span className="truncate">
                            #{order.courier.consignmentId}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 shrink-0"
                            onClick={() =>
                              handleCopy(
                                order.courier.consignmentId,
                                'Consignment ID',
                              )
                            }
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-muted-foreground italic text-xs">
                          Pending Booking
                        </p>
                      )}
                    </div>

                    {/* Tracking Code */}
                    <div className="space-y-1 p-2.5 rounded-lg bg-amber-500/10 border border-amber-200 dark:border-amber-900/40">
                      <p className="text-amber-800 dark:text-amber-300 font-medium text-[11px]">
                        Tracking Code
                      </p>
                      {order.courier?.trackingCode ? (
                        (() => {
                          const isPathao = order.courier.provider === 'PATHAO';
                          const trackingUrl = isPathao
                            ? `https://hermes-merchant.pathao.com/tracking?consignment_id=${order.courier.trackingCode || order.courier.consignmentId}`
                            : `https://steadfast.com.bd/t/${order.courier.trackingCode || order.courier.consignmentId}`;

                          return (
                            <div className="flex items-center justify-between gap-1 font-mono font-bold text-amber-700 dark:text-amber-400">
                              <span className="truncate">
                                {order.courier.trackingCode}
                              </span>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-5 w-5"
                                  onClick={() =>
                                    handleCopy(
                                      order.courier.trackingCode,
                                      'Tracking Code',
                                    )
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
                            </div>
                          );
                        })()
                      ) : (
                        <p className="text-muted-foreground italic text-xs">
                          Not Dispatched
                        </p>
                      )}
                    </div>

                    {/* Delivery Status */}
                    <div className="space-y-1 p-2.5 rounded-lg bg-muted/40 border">
                      <p className="text-muted-foreground font-medium text-[11px]">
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

                    {/* Parcel Weight & COD */}
                    <div className="space-y-1 p-2.5 rounded-lg bg-muted/40 border">
                      <p className="text-muted-foreground font-medium text-[11px]">
                        Weight & COD
                      </p>
                      <p className="font-semibold text-foreground text-xs">
                        {calculateOrderWeight(order.items)} KG · COD: Tk{' '}
                        {order.courier?.codAmount ||
                          order.financials?.total ||
                          0}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* SECTION: Order Notes (if present) */}
              {(order.internalNotes || order.customerNotes) && (
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Order Instructions & Staff Notes
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {order.customerNotes && (
                      <div className="p-3 rounded-xl bg-muted/50 border space-y-1">
                        <strong className="text-foreground block font-semibold">
                          Customer Instructions:
                        </strong>
                        <p className="text-muted-foreground leading-relaxed">
                          {order.customerNotes}
                        </p>
                      </div>
                    )}
                    {order.internalNotes && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 space-y-1">
                        <strong className="block font-semibold">
                          Internal Staff Note:
                        </strong>
                        <p className="leading-relaxed">{order.internalNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ══════════════════════════════════════════════════════
                RIGHT COLUMN (5 cols): Customer, Fraud Intel & Ledger
               ══════════════════════════════════════════════════════ */}
            <div className="lg:col-span-5 space-y-6">
              {/* SECTION: Customer & Shipping Destination */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <User className="h-4 w-4 text-primary" />
                  Customer & Shipping Destination
                </span>

                <Card className="shadow-2xs border bg-card rounded-xl">
                  <CardContent className="p-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                          {order.customer?.name?.[0]?.toUpperCase() || 'C'}
                        </div>
                        <span className="font-bold text-foreground text-sm">
                          {order.customer?.name}
                        </span>
                      </div>
                      <a
                        href={`tel:${order.customer?.phone}`}
                        className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline bg-primary/5 px-2 py-1 rounded-md"
                      >
                        <Phone className="h-3 w-3" /> Call
                      </a>
                    </div>

                    {/* Phone row with 1-click copy */}
                    <div className="flex items-center justify-between gap-2 p-2.5 bg-muted/40 rounded-lg">
                      <div className="flex items-center gap-2 min-w-0">
                        <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="font-mono text-xs font-semibold truncate">
                          {order.customer?.phone}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6.5 px-2 text-xs gap-1 shrink-0"
                        onClick={() =>
                          handleCopy(order.customer?.phone, 'Phone Number')
                        }
                      >
                        {copiedField === 'Phone Number' ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span className="text-emerald-600 font-semibold text-[11px]">
                              Copied
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span className="text-[11px]">Copy</span>
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Address row with 1-click copy */}
                    <div className="flex items-start justify-between gap-2 p-2.5 bg-muted/40 rounded-lg">
                      <div className="flex items-start gap-2 text-xs leading-relaxed min-w-0">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <p className="font-medium text-foreground">
                            {order.customer?.address}
                          </p>
                          {(order.customer?.district ||
                            order.customer?.upazila) && (
                            <p className="text-muted-foreground mt-0.5 font-normal">
                              {[
                                order.customer?.upazila,
                                order.customer?.district,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6.5 px-2 text-xs gap-1 shrink-0"
                        onClick={() =>
                          handleCopy(
                            `${order.customer?.address}, ${[order.customer?.upazila, order.customer?.district].filter(Boolean).join(', ')}`,
                            'Address',
                          )
                        }
                      >
                        {copiedField === 'Address' ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span className="text-emerald-600 font-semibold text-[11px]">
                              Copied
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span className="text-[11px]">Copy</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* SECTION: Fraud Intelligence & Courier Success Rate */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-indigo-600" />
                    Courier Success Intelligence
                  </span>
                  <div className="flex items-center gap-1.5">
                    {/* Risk Badge */}
                    {isFraudLoading ? (
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Loader2 className="h-3 w-3 animate-spin" /> Checking...
                      </span>
                    ) : fraudStatus === 'RISK' ? (
                      <Badge
                        variant="destructive"
                        className="text-[10px] uppercase font-bold gap-1 px-2 py-0.5"
                      >
                        <ShieldAlert className="h-3 w-3" /> High Risk
                      </Badge>
                    ) : fraudStatus === 'WARNING' ? (
                      <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 text-[10px] uppercase font-bold gap-1 px-2 py-0.5">
                        <AlertTriangle className="h-3 w-3" /> Medium Risk
                      </Badge>
                    ) : (
                      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-[10px] uppercase font-bold gap-1 px-2 py-0.5">
                        <ShieldCheck className="h-3 w-3" /> Safe Buyer
                      </Badge>
                    )}

                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isFraudLoading}
                      onClick={handleResyncFraud}
                      className="h-6.5 w-6.5 p-0 text-muted-foreground hover:text-foreground"
                      title="Resync courier records from Steadfast"
                    >
                      <RefreshCw
                        className={cn(
                          'w-3.5 h-3.5',
                          isFraudLoading && 'animate-spin',
                        )}
                      />
                    </Button>
                  </div>
                </div>

                {/* Fraud Reports Alert Banner */}
                {hasFraudReports && (
                  <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        {courierStats.fraudReports.length} reported fraud
                        record(s) on courier network!
                      </span>
                    </div>
                    <div className="space-y-1">
                      {courierStats.fraudReports.map(
                        (report: any, idx: number) => (
                          <div
                            key={idx}
                            className="bg-background/80 p-2 rounded border border-destructive/20 text-foreground text-[11px]"
                          >
                            {typeof report === 'string'
                              ? report
                              : report.report ||
                                report.note ||
                                JSON.stringify(report)}
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

                {/* 4-Metric Grid */}
                <Card className="shadow-2xs border bg-linear-to-br from-indigo-50/20 via-card to-card rounded-xl overflow-hidden">
                  <CardContent className="p-3.5 grid grid-cols-2 gap-2.5">
                    {/* Success Rate */}
                    <div className="p-2.5 rounded-lg bg-muted/50 border space-y-1">
                      <div className="flex items-center justify-between text-muted-foreground text-[11px]">
                        <span className="font-semibold">Success Rate</span>
                        <TrendingUp className="w-3 h-3" />
                      </div>
                      <span
                        className={cn(
                          'text-xl font-black font-mono block',
                          courierStats?.isNew ||
                            courierStats?.totalParcels === 0
                            ? 'text-sky-600'
                            : (courierStats?.successRate ?? 0) >= 80
                              ? 'text-emerald-600'
                              : (courierStats?.successRate ?? 0) >= 50
                                ? 'text-amber-600'
                                : 'text-destructive',
                        )}
                      >
                        {courierStats?.isNew || courierStats?.totalParcels === 0
                          ? 'New'
                          : `${courierStats?.successRate ?? 0}%`}
                      </span>
                    </div>

                    {/* Total Delivered */}
                    <div className="p-2.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 space-y-1">
                      <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 text-[11px]">
                        <span className="font-semibold">Delivered</span>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      </div>
                      <p className="text-xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                        {courierStats?.totalDelivered || 0}
                      </p>
                    </div>

                    {/* Total Cancelled */}
                    <div className="p-2.5 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 space-y-1">
                      <div className="flex items-center justify-between text-destructive text-[11px]">
                        <span className="font-semibold">Cancelled</span>
                        <XCircle className="w-3 h-3 text-destructive" />
                      </div>
                      <p className="text-xl font-black font-mono text-destructive">
                        {courierStats?.totalCancelled || 0}
                      </p>
                    </div>

                    {/* Total Parcels */}
                    <div className="p-2.5 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 space-y-1">
                      <div className="flex items-center justify-between text-indigo-800 dark:text-indigo-300 text-[11px]">
                        <span className="font-semibold">Total Parcels</span>
                        <Package className="w-3 h-3 text-indigo-600" />
                      </div>
                      <p className="text-xl font-black font-mono text-indigo-700 dark:text-indigo-400">
                        {courierStats?.totalParcels || 0}
                      </p>
                    </div>
                  </CardContent>

                  {/* Store Internal History Footer */}
                  {storeStats && (
                    <div className="px-3.5 py-2 bg-muted/40 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>
                        SHAZ Orders:{' '}
                        <strong className="text-foreground">
                          {storeStats.totalOrders}
                        </strong>
                      </span>
                      <span>
                        Success:{' '}
                        <strong
                          className={
                            storeStats.successRate >= 80
                              ? 'text-emerald-600'
                              : 'text-amber-600'
                          }
                        >
                          {storeStats.successRate !== null
                            ? `${storeStats.successRate}%`
                            : 'New'}
                        </strong>
                      </span>
                    </div>
                  )}
                </Card>
              </div>

              {/* SECTION: Financial Settlement Ledger */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Financial Settlement
                </span>

                <Card className="shadow-2xs border bg-card rounded-xl">
                  <CardContent className="p-4 space-y-2.5 text-xs">
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="font-mono">
                        Tk {order.financials?.subtotal || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Delivery Charge</span>
                      <span className="font-mono">
                        Tk {order.financials?.deliveryCharge || 0}
                      </span>
                    </div>
                    {order.financials?.discount > 0 && (
                      <div className="flex justify-between items-center text-emerald-600">
                        <span>Discount</span>
                        <span className="font-mono">
                          -Tk {order.financials?.discount}
                        </span>
                      </div>
                    )}
                    <Separator className="my-1.5" />
                    <div className="flex justify-between items-center text-base font-bold text-foreground">
                      <span>Total Amount</span>
                      <span className="font-mono text-primary text-lg">
                        Tk {order.financials?.total || 0}
                      </span>
                    </div>

                    <div className="pt-2 border-t flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Method:</span>
                        <span className="font-bold uppercase text-foreground">
                          {order.payment?.method || 'COD'}
                        </span>
                      </div>
                      <PaymentStatusBadge
                        status={order.payment?.status}
                        size="xs"
                      />
                    </div>

                    {order.payment?.transactionId && (
                      <div className="p-2 bg-muted/40 rounded flex items-center justify-between font-mono text-[11px]">
                        <span className="text-muted-foreground">TrxID:</span>
                        <span className="font-semibold text-foreground">
                          {order.payment?.transactionId}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Footer Quick Actions */}
        <div className="shrink-0 p-4 sm:px-6 sm:py-4 border-t bg-background/95 backdrop-blur-md z-10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-muted-foreground font-medium shrink-0">
              Quick Status:
            </span>
            <Select
              value={order.status}
              disabled={isUpdatingStatus}
              onValueChange={handleQuickStatusChange}
            >
              <SelectTrigger className="h-8.5 text-xs w-48 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(() => {
                  const isBooked = Boolean(
                    (order.courier?.consignmentId && String(order.courier.consignmentId).trim()) ||
                    (order.courier?.trackingCode && String(order.courier.trackingCode).trim()),
                  );

                  if (!isBooked) {
                    return (
                      <>
                        <SelectItem value="PENDING" className="text-xs">Pending</SelectItem>
                        <SelectItem value="CONFIRMED_STEADFAST" className="text-xs font-semibold text-amber-600">
                          Confirm & Book Steadfast
                        </SelectItem>
                        <SelectItem value="CONFIRMED_PATHAO" className="text-xs font-semibold text-rose-600">
                          Confirm & Book Pathao
                        </SelectItem>
                        <SelectItem value="CONFIRMED_MANUAL" className="text-xs text-muted-foreground">
                          Confirm Only (Manual)
                        </SelectItem>
                        <SelectItem value="PROCESSING" className="text-xs">Processing</SelectItem>
                        <SelectItem value="SHIPPED" className="text-xs">Shipped</SelectItem>
                        <SelectItem value="DELIVERED" className="text-xs">Delivered</SelectItem>
                        <SelectItem value="RETURNED" className="text-xs">Returned</SelectItem>
                        <SelectItem value="CANCELLED" className="text-xs">Cancelled</SelectItem>
                      </>
                    );
                  }

                  return (Object.keys(ORDER_STATUSES) as OrderStatus[]).map(st => (
                    <SelectItem key={st} value={st} className="text-xs">
                      {ORDER_STATUSES[st].label}
                    </SelectItem>
                  ));
                })()}
              </SelectContent>
            </Select>
            {isUpdatingStatus && (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button
              variant="outline"
              size="sm"
              className="h-8.5 text-xs gap-1.5"
              onClick={() => window.print()}
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </Button>
            <Link
              href={`/dashboard/orders/edit/${order._id}`}
              className={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className: 'h-8.5 text-xs gap-1.5',
              })}
            >
              <Pencil className="h-3.5 w-3.5" /> Edit Order
            </Link>
            <Link
              href={`/dashboard/orders/${order._id}`}
              className={buttonVariants({
                variant: 'default',
                size: 'sm',
                className: 'h-8.5 text-xs gap-1.5',
              })}
            >
              <ExternalLink className="h-3.5 w-3.5" /> Full Page
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

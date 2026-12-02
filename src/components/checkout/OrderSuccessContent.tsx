'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Copy,
  Check,
  Printer,
  ShoppingBag,
  Home,
  MapPin,
  CreditCard,
  Clock,
  ArrowRight,
  Phone,
  MessageSquare,
  Sparkles,
  PartyPopper
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { trackPurchaseOnce, trackContactClick } from '@/lib/gtm';
import { STORE_CONTACT } from '@/constant/CONTACT';

interface OrderSuccessContentProps {
  orderId?: string;
  order?: any;
}

export function OrderSuccessContent({
  orderId,
  order,
}: OrderSuccessContentProps) {
  const [copied, setCopied] = useState(false);

  const displayOrderId = order?.orderId || order?.orderNumber || orderId || '';
  const customerName = order?.customer?.name || '';
  const customerPhone = order?.customer?.phone || '';
  const customerAddress = order?.customer?.address || '';
  const customerDistrict = order?.customer?.district || '';
  const customerUpazila = order?.customer?.upazila || '';

  const items = useMemo(
    () => (Array.isArray(order?.items) ? order.items : []),
    [order?.items],
  );
  const financials = order?.financials || null;
  const paymentMethod = order?.payment?.method || 'COD';
  const orderStatus = order?.status || 'PENDING';
  const orderDate = order?.createdAt ? new Date(order.createdAt) : new Date();

  const estimatedDeliveryWindow = (() => {
    const dist = (customerDistrict || '').toLowerCase();
    const upa = (customerUpazila || '').toLowerCase();
    if (dist.includes('outside') || upa.includes('outside')) return '2-4 Days';
    if (
      dist.includes('gazipur') ||
      dist.includes('narayanganj') ||
      upa.includes('sub-dhaka')
    ) {
      return '2-3 Days';
    }
    if (dist.includes('dhaka')) return '1-2 Days';
    return '2-4 Days';
  })();

  // Fire deduplicated GTM purchase event once per order (maps to Meta Pixel Purchase + GA4 purchase)
  useEffect(() => {
    if (!displayOrderId) return;
    trackPurchaseOnce({
      orderId: displayOrderId,
      total: Number(financials?.total) || 0,
      subtotal: Number(financials?.subtotal) || 0,
      shipping: Number(financials?.deliveryCharge) || 0,
      discount: Number(financials?.discount) || 0,
      coupon: order?.coupon?.code,
      paymentMethod,
      items,
      customer: {
        name: customerName,
        phone: customerPhone,
        district: customerDistrict,
      },
    });
  }, [
    customerDistrict,
    customerName,
    customerPhone,
    displayOrderId,
    financials?.deliveryCharge,
    financials?.discount,
    financials?.subtotal,
    financials?.total,
    items,
    order?.coupon?.code,
    paymentMethod,
  ]);

  const handleCopy = () => {
    if (!displayOrderId) return;
    navigator.clipboard.writeText(displayOrderId);
    setCopied(true);
    toast.success('Order ID copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 text-center animate-in fade-in zoom-in-95 duration-500">
      {/* ── Hero Success Header ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-8 sm:p-12 text-white shadow-xl">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-white/20 blur-3xl rounded-full"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-900/40 blur-3xl rounded-full"></div>
        
        <div className="relative z-10 space-y-6">
          <div className="mx-auto w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-4 ring-white/30 shadow-2xl mb-4">
            <CheckCircle2 className="w-10 h-10 text-white drop-shadow-md" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight drop-shadow-sm flex items-center justify-center gap-3">
              Order Confirmed! <PartyPopper className="w-8 h-8 text-yellow-300 animate-bounce" />
            </h1>
            <p className="text-emerald-50 text-sm sm:text-base max-w-lg mx-auto font-medium">
              Thank you {customerName ? customerName : 'for your purchase'}. Your order is successfully placed and is now being processed.
            </p>
          </div>
        </div>
      </div>

      {/* ── Unified Receipt Card ── */}
      <div className="border border-border/50 rounded-3xl bg-card shadow-lg text-left overflow-hidden">
        {/* Card Header: Order Reference + Date + Copy */}
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-muted/30 border-b border-border/50">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Order Reference
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xl sm:text-2xl font-black text-foreground drop-shadow-sm">
                #{displayOrderId}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="bg-background border shadow-sm hover:bg-muted text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-all cursor-pointer flex items-center justify-center"
                title="Copy Order ID"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <Badge
              variant="outline"
              className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5"
            >
              {orderStatus}
            </Badge>
            <span className="text-xs font-medium text-muted-foreground block">
              {format(orderDate, 'MMM dd, yyyy • hh:mm a')}
            </span>
          </div>
        </div>

        {/* Shipping & Payment Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-b border-border/50 bg-card">
          <div className="p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" /> Delivery Details
            </h3>
            <div className="space-y-1">
              <p className="font-bold text-sm text-foreground">
                {customerName || 'Customer Name'}
              </p>
              <p className="text-sm text-muted-foreground">
                {customerAddress || 'Delivery Address'}
                {customerUpazila ? `, ${customerUpazila}` : ''}
                {customerDistrict ? `, ${customerDistrict}` : ''}
              </p>
              {customerPhone && (
                <p className="text-sm font-medium text-foreground pt-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-muted-foreground" /> {customerPhone}
                </p>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" /> Payment Info
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="font-semibold text-xs rounded-md">
                  {paymentMethod === 'COD' ? 'Cash on Delivery' : paymentMethod}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  Est. Delivery:{' '}
                  <strong className="text-foreground font-semibold">
                    {estimatedDeliveryWindow}
                  </strong>
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Ordered Items & Financial Totals */}
        <div className="p-5 sm:p-6 bg-muted/10">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-primary" /> Order Summary
          </h3>
          {items.length > 0 && (
            <div className="space-y-3 mb-6">
              {items.map((item: any, idx: number) => {
                const itemImg =
                  item.image ||
                  (typeof item.product === 'object'
                    ? item.product?.images?.[0]
                    : null);
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 p-3 rounded-xl bg-card border shadow-xs hover:border-primary/20 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-lg bg-muted border overflow-hidden shrink-0">
                        {itemImg ? (
                          <img
                            src={itemImg}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-muted-foreground">
                            No Img
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="font-bold text-sm text-foreground truncate">
                          {item.title}
                        </p>
                        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 flex-wrap">
                          {item.size && item.size !== 'Default' && (
                            <Badge variant="outline" className="text-[10px] py-0 h-4 px-1.5">{item.size}</Badge>
                          )}
                          {item.color && item.color !== 'Default' && (
                            <Badge variant="outline" className="text-[10px] py-0 h-4 px-1.5 flex items-center gap-1">
                              <span
                                className="w-2 h-2 rounded-full border border-border"
                                style={{ backgroundColor: item.colorCode || item.color }}
                              />
                              {item.color}
                            </Badge>
                          )}
                          <span className="bg-muted px-1.5 py-0.5 rounded text-[10px]">Qty: {item.quantity}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm text-foreground">
                        ৳{item.unitPrice * item.quantity}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          ৳{item.unitPrice} each
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {financials && (
            <div className="max-w-xs ml-auto space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground font-medium">
                <span>Subtotal</span>
                <span className="text-foreground">৳{financials.subtotal}</span>
              </div>
              <div className="flex justify-between text-muted-foreground font-medium">
                <span>Delivery Charge</span>
                <span className="text-foreground">৳{financials.deliveryCharge}</span>
              </div>
              {financials.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount</span>
                  <span>- ৳{financials.discount}</span>
                </div>
              )}
              <Separator className="my-3" />
              <div className="flex justify-between items-center text-lg font-black text-foreground">
                <span>Total</span>
                <span className="text-2xl text-primary drop-shadow-sm">
                  ৳{financials.total}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Actions Bar ── */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 print:hidden">
        <Link
          href="/shop"
          className={cn(
            buttonVariants({ variant: 'default', size: 'lg' }),
            'w-full sm:w-auto rounded-full px-8 text-sm font-bold uppercase tracking-wider gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer'
          )}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Continue Shopping</span>
        </Link>

        <Button
          variant="outline"
          size="lg"
          onClick={handlePrint}
          className="w-full sm:w-auto rounded-full px-6 text-sm font-bold gap-2 cursor-pointer shadow-sm"
        >
          <Printer className="h-4 w-4 text-muted-foreground" />
          <span>Print Receipt</span>
        </Button>

        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'lg' }),
            'w-full sm:w-auto rounded-full px-6 text-sm font-bold gap-2 text-muted-foreground hover:text-foreground cursor-pointer'
          )}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </Link>
      </div>

      {/* ── Helpline ── */}
      <div className="pt-4 pb-2 print:hidden">
        <div className="inline-flex items-center justify-center gap-4 bg-muted/50 px-6 py-2.5 rounded-full border border-border/50 shadow-sm text-sm font-medium">
          <span className="text-muted-foreground">Need support?</span>
          <a
            href={STORE_CONTACT.telHref}
            onClick={() =>
              trackContactClick({
                method: 'phone',
                location: 'order_success_helpline',
              })
            }
            className="flex items-center gap-1.5 text-foreground hover:text-primary transition-colors"
          >
            <Phone className="h-3.5 w-3.5" />
            {STORE_CONTACT.phoneLocal}
          </a>
          <div className="w-1 h-1 rounded-full bg-border" />
          <a
            href={STORE_CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackContactClick({
                method: 'whatsapp',
                location: 'order_success_helpline',
              })
            }
            className="flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

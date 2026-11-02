'use client';

import React from 'react';
import {
  Clock,
  CheckCircle2,
  Package,
  Truck,
  RotateCcw,
  XCircle,
  LucideIcon,
  CheckCheck,
  Coins,
  Banknote,
  Globe,
  Phone,
  MessageSquare,
  MessageCircle,
  Store,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'RETURNED'
  | 'CANCELLED';

export type PaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID' | 'REFUNDED';
export type OrderSource = 'WEB' | 'PHONE' | 'FACEBOOK' | 'WHATSAPP' | 'MANUAL';

export interface OrderStatusMeta {
  status: OrderStatus;
  label: string;
  description: string;
  phase: 'pipeline' | 'terminal';
  badgeClass: string;
  dotClass: string;
  borderClass: string;
  leftBorderClass: string;
  pillBg: string;
  pillText: string;
  ringClass: string;
  Icon: LucideIcon;
}

export const ORDER_STATUSES: Record<OrderStatus, OrderStatusMeta> = {
  PENDING: {
    status: 'PENDING',
    label: 'Pending',
    description: 'Awaiting customer confirmation call',
    phase: 'pipeline',
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/15',
    dotClass: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
    borderClass: 'border-amber-500/30',
    leftBorderClass: 'border-l-4 border-l-amber-500',
    pillBg: 'bg-amber-500/10',
    pillText: 'text-amber-700 dark:text-amber-300',
    ringClass: 'ring-amber-500/30',
    Icon: Clock,
  },
  CONFIRMED: {
    status: 'CONFIRMED',
    label: 'Confirmed',
    description: 'Verified & queued for warehouse packing',
    phase: 'pipeline',
    badgeClass:
      'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30 hover:bg-blue-500/15',
    dotClass: 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]',
    borderClass: 'border-blue-500/30',
    leftBorderClass: 'border-l-4 border-l-blue-600',
    pillBg: 'bg-blue-500/10',
    pillText: 'text-blue-700 dark:text-blue-300',
    ringClass: 'ring-blue-500/30',
    Icon: CheckCircle2,
  },
  PROCESSING: {
    status: 'PROCESSING',
    label: 'Processing',
    description: 'Packaging & generating shipping label',
    phase: 'pipeline',
    badgeClass:
      'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30 hover:bg-purple-500/15',
    dotClass: 'bg-purple-600 shadow-[0_0_8px_rgba(147,51,234,0.6)]',
    borderClass: 'border-purple-500/30',
    leftBorderClass: 'border-l-4 border-l-purple-600',
    pillBg: 'bg-purple-500/10',
    pillText: 'text-purple-700 dark:text-purple-300',
    ringClass: 'ring-purple-500/30',
    Icon: Package,
  },
  SHIPPED: {
    status: 'SHIPPED',
    label: 'Shipped',
    description: 'Handed over to courier & in transit',
    phase: 'pipeline',
    badgeClass:
      'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/15',
    dotClass: 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]',
    borderClass: 'border-cyan-500/30',
    leftBorderClass: 'border-l-4 border-l-cyan-500',
    pillBg: 'bg-cyan-500/10',
    pillText: 'text-cyan-700 dark:text-cyan-300',
    ringClass: 'ring-cyan-500/30',
    Icon: Truck,
  },
  DELIVERED: {
    status: 'DELIVERED',
    label: 'Delivered',
    description: 'Successfully received by customer',
    phase: 'pipeline',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20 font-semibold',
    dotClass: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]',
    borderClass: 'border-emerald-500/30',
    leftBorderClass: 'border-l-4 border-l-emerald-500',
    pillBg: 'bg-emerald-500/15',
    pillText: 'text-emerald-700 dark:text-emerald-300',
    ringClass: 'ring-emerald-500/30',
    Icon: CheckCircle2,
  },
  RETURNED: {
    status: 'RETURNED',
    label: 'Returned',
    description: 'Customer rejected / returned to hub',
    phase: 'terminal',
    badgeClass:
      'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30 hover:bg-orange-500/15',
    dotClass: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]',
    borderClass: 'border-orange-500/30',
    leftBorderClass: 'border-l-4 border-l-orange-500',
    pillBg: 'bg-orange-500/10',
    pillText: 'text-orange-700 dark:text-orange-300',
    ringClass: 'ring-orange-500/30',
    Icon: RotateCcw,
  },
  CANCELLED: {
    status: 'CANCELLED',
    label: 'Cancelled',
    description: 'Order voided or cancelled',
    phase: 'terminal',
    badgeClass:
      'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30 hover:bg-rose-500/15',
    dotClass: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]',
    borderClass: 'border-rose-500/30',
    leftBorderClass: 'border-l-4 border-l-rose-500',
    pillBg: 'bg-rose-500/10',
    pillText: 'text-rose-700 dark:text-rose-300',
    ringClass: 'ring-rose-500/30',
    Icon: XCircle,
  },
};

export interface PaymentStatusMeta {
  status: PaymentStatus;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
  stampClass: string;
  Icon: LucideIcon;
}

export const PAYMENT_STATUSES: Record<PaymentStatus, PaymentStatusMeta> = {
  PAID: {
    status: 'PAID',
    label: 'Fully Paid (100%)',
    shortLabel: 'Paid',
    description: '100% cleared & settled',
    badgeClass: 'bg-emerald-600 text-white font-bold border-emerald-600',
    dotClass: 'bg-emerald-200',
    stampClass:
      'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs',
    Icon: CheckCheck,
  },
  PARTIAL: {
    status: 'PARTIAL',
    label: 'Partial Advance Paid',
    shortLabel: 'Partial',
    description: 'Advance fee received, remaining COD due',
    badgeClass:
      'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border-amber-400 font-semibold',
    dotClass: 'bg-amber-500',
    stampClass:
      'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border-amber-400 font-bold',
    Icon: Coins,
  },
  UNPAID: {
    status: 'UNPAID',
    label: 'Unpaid (Due on Delivery)',
    shortLabel: 'Due on COD',
    description: 'Zero advance, collect full amount upon delivery',
    badgeClass:
      'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700 font-semibold',
    dotClass: 'bg-zinc-400',
    stampClass:
      'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700 font-bold',
    Icon: Banknote,
  },
  REFUNDED: {
    status: 'REFUNDED',
    label: 'Refunded / Returned',
    shortLabel: 'Refunded',
    description: 'Payment reimbursed to customer',
    badgeClass:
      'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border-purple-300 dark:border-purple-800 font-semibold',
    dotClass: 'bg-purple-500',
    stampClass:
      'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border-purple-300 dark:border-purple-800 font-bold',
    Icon: RotateCcw,
  },
};

export interface OrderSourceMeta {
  source: OrderSource;
  label: string;
  shortLabel: string;
  desc: string;
  icon: LucideIcon;
  tileClass: string;
  iconColor: string;
}

export const ORDER_SOURCES: Record<OrderSource, OrderSourceMeta> = {
  WEB: {
    source: 'WEB',
    label: 'Online Store / Website',
    shortLabel: 'Web Store',
    desc: 'Customer direct checkout on the website',
    icon: Globe,
    tileClass:
      'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  PHONE: {
    source: 'PHONE',
    label: 'Phone Call',
    shortLabel: 'Phone Order',
    desc: 'Tele-sales or hotline customer order',
    icon: Phone,
    tileClass:
      'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700',
    iconColor: 'text-slate-600 dark:text-slate-300',
  },
  FACEBOOK: {
    source: 'FACEBOOK',
    label: 'Facebook Messenger',
    shortLabel: 'Facebook',
    desc: 'Page messenger inbox or sponsored ad inquiry',
    icon: MessageSquare,
    tileClass:
      'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  WHATSAPP: {
    source: 'WHATSAPP',
    label: 'WhatsApp Direct',
    shortLabel: 'WhatsApp',
    desc: 'Direct business WhatsApp conversation & order',
    icon: MessageCircle,
    tileClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  MANUAL: {
    source: 'MANUAL',
    label: 'Showroom / Walk-In POS',
    shortLabel: 'Walk-In / POS',
    desc: 'Offline showroom walk-in or manual entry',
    icon: Store,
    tileClass:
      'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
};

export function getOrderStatusMeta(status?: string): OrderStatusMeta {
  if (status && status in ORDER_STATUSES) {
    return ORDER_STATUSES[status as OrderStatus];
  }
  return {
    status: 'PENDING',
    label: status || 'Unknown',
    description: '',
    phase: 'pipeline',
    badgeClass: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
    borderClass: 'border-border',
    leftBorderClass: 'border-l-4 border-l-muted',
    pillBg: 'bg-muted',
    pillText: 'text-muted-foreground',
    ringClass: 'ring-muted',
    Icon: Clock,
  };
}

export function getPaymentStatusMeta(status?: string): PaymentStatusMeta {
  if (status && status in PAYMENT_STATUSES) {
    return PAYMENT_STATUSES[status as PaymentStatus];
  }
  return {
    status: 'UNPAID',
    label: status || 'Unknown',
    shortLabel: status || 'Unknown',
    description: '',
    badgeClass: 'bg-muted text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
    stampClass: 'bg-muted text-muted-foreground border-border',
    Icon: Banknote,
  };
}

export function getOrderSourceMeta(source?: string): OrderSourceMeta {
  const normalized = source?.toUpperCase() as OrderSource;
  if (normalized && normalized in ORDER_SOURCES) {
    return ORDER_SOURCES[normalized];
  }
  return {
    source: 'WEB',
    label: source || 'Web Store',
    shortLabel: source || 'Web',
    desc: 'Standard order channel',
    icon: Globe,
    tileClass: 'bg-muted text-muted-foreground border-border',
    iconColor: 'text-muted-foreground',
  };
}

export interface OrderStatusBadgeProps {
  status?: string;
  showDot?: boolean;
  showIcon?: boolean;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function OrderStatusBadge({
  status,
  showDot = true,
  showIcon = false,
  className,
  size = 'sm',
}: OrderStatusBadgeProps) {
  const meta = getOrderStatusMeta(status);
  const Icon = meta.Icon;

  const sizeClasses = {
    xs: 'text-[10px] px-2 py-0.5 gap-1',
    sm: 'text-xs px-2.5 py-0.5 gap-1.5',
    md: 'text-sm px-3 py-1 gap-2',
    lg: 'text-base px-3.5 py-1.5 gap-2',
  }[size];

  const dotSizes = {
    xs: 'h-1.5 w-1.5',
    sm: 'h-2 w-2',
    md: 'h-2 w-2',
    lg: 'h-2.5 w-2.5',
  }[size];

  const iconSizes = {
    xs: 'h-2.5 w-2.5',
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  }[size];

  return (
    <span
      className={cn(
        'inline-flex items-center font-semibold rounded-full border shadow-2xs transition-colors',
        meta.badgeClass,
        sizeClasses,
        className,
      )}
    >
      {showDot && (
        <span
          className={cn('rounded-full shrink-0', meta.dotClass, dotSizes)}
        />
      )}
      {showIcon && <Icon className={cn('shrink-0', iconSizes)} />}
      <span className="capitalize">{meta.label}</span>
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  showIcon = true,
  className,
  size = 'xs',
}: {
  status?: string;
  showIcon?: boolean;
  showDot?: boolean;
  className?: string;
  size?: 'xs' | 'sm';
}) {
  const meta = getPaymentStatusMeta(status);
  const Icon = meta.Icon;

  return (
    <span
      className={cn(
        'inline-flex items-center font-bold uppercase rounded border tracking-wider',
        size === 'xs'
          ? 'text-[10px] px-1.5 py-0.5 gap-1'
          : 'text-xs px-2 py-0.5 gap-1.5',
        meta.stampClass,
        className,
      )}
    >
      {showIcon && (
        <Icon
          className={cn('shrink-0', size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5')}
        />
      )}
      <span>{meta.shortLabel}</span>
    </span>
  );
}

export function OrderSourceBadge({
  source,
  showIcon = true,
  className,
}: {
  source?: string;
  showIcon?: boolean;
  className?: string;
}) {
  const meta = getOrderSourceMeta(source);
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-md border',
        meta.tileClass,
        className,
      )}
    >
      {showIcon && <Icon className={cn('h-3 w-3 shrink-0', meta.iconColor)} />}
      <span>{meta.shortLabel}</span>
    </span>
  );
}

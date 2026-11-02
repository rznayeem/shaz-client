'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  Package,
  ChevronDown,
  Truck,
  MapPin,
  CreditCard,
  Calendar,
  ArrowLeft,
  Search,
  Check,
  Clock,
  X,
  RotateCcw,
  Copy,
  ExternalLink,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import Container from '@/components/global/Container';
import { getMyOrdersAction } from '@/actions/orderActions';
import {
  ORDER_STATUS_CONFIG,
  type Order,
  type OrderStatus,
  type OrderTimeline,
} from '@/data/orderData';

type FilterTab = 'all' | 'active' | 'completed' | 'cancelled';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Orders' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

function filterOrders(orders: Order[], tab: FilterTab): Order[] {
  switch (tab) {
    case 'active':
      return orders.filter(o =>
        [
          'pending',
          'confirmed',
          'processing',
          'shipped',
          'out-for-delivery',
        ].includes(o.status),
      );
    case 'completed':
      return orders.filter(o => o.status === 'delivered');
    case 'cancelled':
      return orders.filter(o => ['cancelled', 'returned'].includes(o.status));
    default:
      return orders;
  }
}

function mapBackendStatusToClient(status?: string): OrderStatus {
  switch ((status || '').toUpperCase()) {
    case 'PENDING':
      return 'pending';
    case 'CONFIRMED':
      return 'confirmed';
    case 'PROCESSING':
      return 'processing';
    case 'SHIPPED':
      return 'shipped';
    case 'DELIVERED':
      return 'delivered';
    case 'CANCELLED':
      return 'cancelled';
    case 'RETURNED':
      return 'returned';
    default:
      return 'pending';
  }
}

function formatClientOrder(raw: any): Order {
  const status = mapBackendStatusToClient(raw.status);
  const created = new Date(raw.createdAt || Date.now());
  const updated = new Date(raw.updatedAt || raw.createdAt || Date.now());

  // Generate timeline based on status and dates
  const timeline: OrderTimeline[] = [
    {
      status: 'pending',
      label: 'Order Placed',
      date: created.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      time: created.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      description: 'Your order has been received and is awaiting confirmation.',
    },
  ];

  if (['confirmed', 'processing', 'shipped', 'out-for-delivery', 'delivered'].includes(status)) {
    timeline.push({
      status: 'confirmed',
      label: 'Order Confirmed',
      date: updated.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      description: 'Order confirmed and scheduled for fulfillment.',
    });
  }

  if (['processing', 'shipped', 'out-for-delivery', 'delivered'].includes(status)) {
    timeline.push({
      status: 'processing',
      label: 'Processing & Packing',
      date: updated.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      description: 'Items picked from inventory and prepared for courier dispatch.',
    });
  }

  if (['shipped', 'out-for-delivery', 'delivered'].includes(status)) {
    timeline.push({
      status: 'shipped',
      label: 'Handed to Courier',
      date: updated.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      description: raw.courier?.trackingCode
        ? `Consigned to ${raw.courier.provider || 'Courier'} with Tracking: ${raw.courier.trackingCode}`
        : 'Dispatched for delivery.',
    });
  }

  if (status === 'delivered') {
    timeline.push({
      status: 'delivered',
      label: 'Delivered',
      date: updated.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      description: 'Package has been successfully handed over to customer.',
    });
  } else if (status === 'cancelled') {
    timeline.push({
      status: 'cancelled',
      label: 'Order Cancelled',
      date: updated.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      description: 'This order has been cancelled.',
    });
  } else if (status === 'returned') {
    timeline.push({
      status: 'returned',
      label: 'Order Returned',
      date: updated.toLocaleDateString('en-BD', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      description: 'Package was returned to origin.',
    });
  }

  const items = (raw.items || []).map((it: any, idx: number) => {
    let img = it.image || '';
    if (!img && it.product && typeof it.product === 'object' && it.product.images?.length) {
      img = it.product.images[0];
    }
    if (!img) {
      img = '/images/home/new-arrival/new-arrival-1.png';
    }

    return {
      id: it._id || `item-${idx}`,
      name: it.title || it.product?.title || 'Ordered Product',
      image: img,
      size: it.size || 'Standard',
      color: it.color || 'Standard',
      quantity: Number(it.quantity) || 1,
      price: Number(it.unitPrice) || 0,
      slug: it.product?.slug || '',
    };
  });

  const addressParts = [
    raw.customer?.address,
    raw.customer?.upazila,
    raw.customer?.district,
  ].filter(Boolean);

  const estDate = new Date(created);
  estDate.setDate(estDate.getDate() + 3);

  return {
    id: raw._id || raw.orderId,
    orderNumber: raw.orderId || raw.orderNumber || 'ORD-0000',
    status,
    items,
    subtotal: raw.financials?.subtotal || 0,
    deliveryCharge: raw.financials?.deliveryCharge || 0,
    discount: raw.financials?.discount || 0,
    total: raw.financials?.total || 0,
    paymentMethod: raw.payment?.method === 'COD' ? 'Cash on Delivery' : (raw.payment?.method || 'Cash on Delivery'),
    deliveryAddress: addressParts.join(', ') || 'Address not provided',
    placedAt: raw.createdAt || new Date().toISOString(),
    estimatedDelivery: estDate.toLocaleDateString('en-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    timeline,
  };
}

// ─── Status Icon ────────────────────────────────────────────────
function StatusIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'pending':
      return <Clock size={14} />;
    case 'confirmed':
    case 'processing':
      return <Package size={14} />;
    case 'shipped':
    case 'out-for-delivery':
      return <Truck size={14} />;
    case 'delivered':
      return <Check size={14} />;
    case 'cancelled':
      return <X size={14} />;
    case 'returned':
      return <RotateCcw size={14} />;
  }
}

// ─── Status Badge ───────────────────────────────────────────────
function StatusBadge({ status }: { status: OrderStatus }) {
  const config = ORDER_STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.color}`}
    >
      <StatusIcon status={status} />
      {config.label}
    </span>
  );
}

// ─── Copy Button ────────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="p-1 rounded hover:bg-neutral-100 transition-colors"
      title="Copy order number"
    >
      {copied ? (
        <Check size={13} className="text-emerald-600" />
      ) : (
        <Copy size={13} className="text-neutral-400" />
      )}
    </button>
  );
}

// ─── Order Card ─────────────────────────────────────────────────
function OrderCard({ order }: { order: Order }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden hover:border-neutral-200 transition-all shadow-sm">
      {/* Card Header */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsExpanded(!isExpanded)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }
        }}
        className="w-full text-left cursor-pointer"
      >
        <div className="px-5 sm:px-6 py-5">
          {/* Top Row: Order Number + Status */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-neutral-900">
                {order.orderNumber}
              </span>
              <CopyButton text={order.orderNumber} />
            </div>
            <StatusBadge status={order.status} />
          </div>

          {/* Product Preview Row */}
          <div className="flex items-center gap-4">
            {/* Image Stack */}
            <div className="flex -space-x-3">
              {order.items.slice(0, 3).map((item, i) => (
                <div
                  key={item.id}
                  className="relative w-14 h-14 rounded-xl overflow-hidden border-2 border-white shadow-sm bg-neutral-100"
                  style={{ zIndex: 3 - i }}
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
              ))}
              {order.items.length > 3 && (
                <div className="w-14 h-14 rounded-xl bg-neutral-100 border-2 border-white flex items-center justify-center text-xs font-semibold text-neutral-500">
                  +{order.items.length - 3}
                </div>
              )}
            </div>

            {/* Order Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-900 truncate">
                {order.items[0]?.name || 'SHAZ Kashmiri Shawl'}
                {order.items.length > 1 && (
                  <span className="text-neutral-400">
                    {' '}
                    +{order.items.length - 1} more
                  </span>
                )}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-neutral-500">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
                <span className="text-xs text-neutral-300">•</span>
                <span className="text-xs text-neutral-500">
                  {new Date(order.placedAt).toLocaleDateString('en-BD', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {/* Total + Expand */}
            <div className="text-right shrink-0 flex items-center gap-3">
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  TK. {order.total.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-neutral-400">
                  {order.paymentMethod}
                </p>
              </div>
              <ChevronDown
                size={16}
                className={`text-neutral-400 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-neutral-100">
              {/* Items Detail */}
              <div className="px-5 sm:px-6 py-4">
                <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                  Items
                </h4>
                <div className="space-y-3">
                  {order.items.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-neutral-50 shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Size: {item.size} · Color: {item.color} · Qty:{' '}
                          {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-neutral-900 shrink-0">
                        TK.{' '}
                        {(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="px-5 sm:px-6 py-4 bg-neutral-50/50 border-t border-neutral-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Left: Price Breakdown */}
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                      Payment Summary
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-500">Subtotal</span>
                        <span className="text-neutral-700">
                          TK. {order.subtotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-500">Delivery</span>
                        <span className="text-neutral-700">
                          TK. {order.deliveryCharge.toLocaleString('en-IN')}
                        </span>
                      </div>
                      {order.discount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-500">Discount</span>
                          <span className="text-emerald-600">
                            -TK. {order.discount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-neutral-200 flex justify-between">
                        <span className="text-sm font-semibold text-neutral-900">
                          Total
                        </span>
                        <span className="text-sm font-semibold text-neutral-900">
                          TK. {order.total.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Delivery Info */}
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                      Delivery Details
                    </h4>
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2">
                        <MapPin
                          size={14}
                          className="text-neutral-400 mt-0.5 shrink-0"
                        />
                        <p className="text-sm text-neutral-600 leading-relaxed">
                          {order.deliveryAddress}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard
                          size={14}
                          className="text-neutral-400 shrink-0"
                        />
                        <p className="text-sm text-neutral-600">
                          {order.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar
                          size={14}
                          className="text-neutral-400 shrink-0"
                        />
                        <p className="text-sm text-neutral-600">
                          Est. delivery: {order.estimatedDelivery}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="px-5 sm:px-6 py-4 border-t border-neutral-100">
                <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
                  Order Timeline
                </h4>
                <div className="relative">
                  {order.timeline.map((step, i) => {
                    const isLast = i === order.timeline.length - 1;
                    const config = ORDER_STATUS_CONFIG[step.status];
                    return (
                      <div key={i} className="flex gap-3 pb-4 last:pb-0">
                        {/* Dot + Line */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-3 h-3 rounded-full shrink-0 ${
                              isLast ? config.dotColor : 'bg-neutral-300'
                            } ${isLast ? 'ring-4 ring-opacity-20' : ''}`}
                            style={
                              isLast
                                ? {
                                    boxShadow: `0 0 0 4px ${config.dotColor}33`,
                                  }
                                : undefined
                            }
                          />
                          {!isLast && (
                            <div className="w-px flex-1 bg-neutral-200 mt-1" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 -mt-0.5 pb-2">
                          <div className="flex items-center gap-2">
                            <p
                              className={`text-sm font-medium ${
                                isLast ? 'text-neutral-900' : 'text-neutral-600'
                              }`}
                            >
                              {step.label}
                            </p>
                          </div>
                          <p className="text-xs text-neutral-400 mt-0.5">
                            {step.date}
                            {step.time && ` at ${step.time}`}
                          </p>
                          {step.description && (
                            <p className="text-xs text-neutral-500 mt-1">
                              {step.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="px-5 sm:px-6 py-4 border-t border-neutral-100 flex flex-wrap gap-2">
                <Link
                  href={`/checkout/success?orderId=${encodeURIComponent(order.orderNumber)}`}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors"
                >
                  <ExternalLink size={14} />
                  Live Order Tracker
                </Link>
                {order.items[0] && (
                  <Link
                    href="/shop"
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors"
                  >
                    <ShoppingBag size={14} />
                    Shop More
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Empty State ────────────────────────────────────────────────
function EmptyOrders({ tab }: { tab: FilterTab }) {
  const messages: Record<FilterTab, { title: string; desc: string }> = {
    all: {
      title: 'No orders yet',
      desc: "When you place your first order, it'll appear here. Start shopping to find something you love!",
    },
    active: {
      title: 'No active orders',
      desc: "You don't have any active orders right now. Your in-progress orders will show up here.",
    },
    completed: {
      title: 'No completed orders',
      desc: "You haven't completed any orders yet. Once delivered, they'll appear here.",
    },
    cancelled: {
      title: 'No cancelled orders',
      desc: "Great news — you haven't cancelled any orders!",
    },
  };

  const msg = messages[tab];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16 sm:py-24"
    >
      <div className="w-20 h-20 bg-neutral-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
        <Package size={32} className="text-neutral-400" />
      </div>
      <h3 className="text-lg font-semibold text-neutral-900 mb-1.5">
        {msg.title}
      </h3>
      <p className="text-sm text-neutral-500 max-w-sm mx-auto mb-6">
        {msg.desc}
      </p>
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors active:scale-[0.98]"
      >
        <ShoppingBag size={16} />
        Start Shopping
      </Link>
    </motion.div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────
export default function OrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Redirect if not logged in
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/login?callbackUrl=/orders');
    }
  }, [isPending, session, router]);

  // Fetch real orders from database
  useEffect(() => {
    if (!session?.user) return;
    let isMounted = true;

    async function loadOrders() {
      setIsLoadingOrders(true);
      try {
        const res = await getMyOrdersAction();
        if (isMounted && res.success && Array.isArray(res.data)) {
          const formatted = res.data.map(formatClientOrder);
          setOrders(formatted);
        }
      } catch (err) {
        console.error('Failed to load user orders:', err);
      } finally {
        if (isMounted) setIsLoadingOrders(false);
      }
    }

    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [session?.user]);

  if (isPending || (isLoadingOrders && session?.user)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 size={32} className="animate-spin text-neutral-900" />
        <p className="text-sm text-neutral-500">Loading your orders...</p>
      </div>
    );
  }

  if (!session?.user) return null;

  // Filter + search
  let filteredOrders = filterOrders(orders, activeTab);
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredOrders = filteredOrders.filter(
      o =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.items.some(item => item.name.toLowerCase().includes(q)),
    );
  }

  return (
    <section className="pt-37 pb-section">
      <Container>
        <div className="max-w-4xl mx-auto">
          {/* Back + Header */}
          <div className="mb-6 sm:mb-8">
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-4"
            >
              <ArrowLeft size={16} />
              Back to Account
            </Link>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                  My Orders
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  Track, manage, and review your orders
                </p>
              </div>

              {/* Order count */}
              <p className="text-sm text-neutral-500">
                <span className="font-semibold text-neutral-900">
                  {orders.length}
                </span>{' '}
                total orders
              </p>
            </div>
          </div>

          {/* Search + Filter Tabs */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by order number or product name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 bg-neutral-100 rounded-xl p-1 mb-6 overflow-x-auto">
            {FILTER_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-neutral-900'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="active-tab"
                    className="absolute inset-0 bg-white rounded-lg shadow-sm"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Order List */}
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {filteredOrders.length === 0 ? (
                <EmptyOrders key={activeTab} tab={activeTab} />
              ) : (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {filteredOrders.map(order => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}

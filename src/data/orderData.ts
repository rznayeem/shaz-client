import { IMAGES } from '@/constant/IMAGES';

// ─── Order types ────────────────────────────────────────────────
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type OrderItem = {
  id: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
};

export type OrderTimeline = {
  status: OrderStatus;
  label: string;
  date: string;
  time?: string;
  description?: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  paymentMethod: string;
  deliveryAddress: string;
  placedAt: string;
  estimatedDelivery: string;
  timeline: OrderTimeline[];
};

// ─── Status config (label, color, icon context) ─────────────────
export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; bgColor: string; dotColor: string }
> = {
  pending: {
    label: 'Pending',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    dotColor: 'bg-amber-500',
  },
  confirmed: {
    label: 'Confirmed',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    dotColor: 'bg-blue-500',
  },
  processing: {
    label: 'Processing',
    color: 'text-indigo-700',
    bgColor: 'bg-indigo-50',
    dotColor: 'bg-indigo-500',
  },
  shipped: {
    label: 'Shipped',
    color: 'text-violet-700',
    bgColor: 'bg-violet-50',
    dotColor: 'bg-violet-500',
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    color: 'text-cyan-700',
    bgColor: 'bg-cyan-50',
    dotColor: 'bg-cyan-500',
  },
  delivered: {
    label: 'Delivered',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    dotColor: 'bg-emerald-500',
  },
  cancelled: {
    label: 'Cancelled',
    color: 'text-red-700',
    bgColor: 'bg-red-50',
    dotColor: 'bg-red-500',
  },
  returned: {
    label: 'Returned',
    color: 'text-neutral-700',
    bgColor: 'bg-neutral-100',
    dotColor: 'bg-neutral-500',
  },
};

// ─── Sample order data ──────────────────────────────────────────
export const sampleOrders: Order[] = [
  {
    id: 'ord-1',
    orderNumber: 'SHZ-2025-00147',
    status: 'shipped',
    items: [
      {
        id: 'item-1',
        name: 'Royal Kashmiri Paisley Border Cream Shawl — 100% Pure Export Quality',
        image: IMAGES.new_arrival_1,
        size: 'Free Size',
        color: 'Ivory Cream',
        quantity: 1,
        price: 1850,
      },
      {
        id: 'item-2',
        name: 'Imperial Kani Woven Kashmiri Shawl — Ivory & Rust Gold',
        image: IMAGES.new_arrival_2,
        size: 'Free Size',
        color: 'Ivory & Rust',
        quantity: 1,
        price: 2100,
      },
    ],
    subtotal: 3950,
    deliveryCharge: 120,
    discount: 320,
    total: 3750,
    paymentMethod: 'Cash on Delivery',
    deliveryAddress:
      'House 12, Road 5, Block C, Mirpur 10, Dhaka 1216, Bangladesh',
    placedAt: '2025-09-22T10:30:00',
    estimatedDelivery: '27-29 Sep, 2025',
    timeline: [
      {
        status: 'pending',
        label: 'Order Placed',
        date: '22 Sep, 2025',
        time: '10:30 AM',
        description: 'Your order has been placed successfully',
      },
      {
        status: 'confirmed',
        label: 'Order Confirmed',
        date: '22 Sep, 2025',
        time: '11:15 AM',
        description: 'Seller has confirmed your order',
      },
      {
        status: 'processing',
        label: 'Processing',
        date: '23 Sep, 2025',
        time: '09:00 AM',
        description: 'Your order is being prepared',
      },
      {
        status: 'shipped',
        label: 'Shipped',
        date: '24 Sep, 2025',
        time: '02:45 PM',
        description: 'Package handed to Steadfast Courier — Tracking: ST24091547',
      },
    ],
  },
  {
    id: 'ord-2',
    orderNumber: 'SHZ-2025-00139',
    status: 'delivered',
    items: [
      {
        id: 'item-3',
        name: 'Shubham Impex 100% Pure Kashmiri Lohi Shawl — Heritage Border',
        image: IMAGES.new_arrival_3,
        size: 'Free Size',
        color: 'Warm Cream',
        quantity: 1,
        price: 1750,
      },
    ],
    subtotal: 1750,
    deliveryCharge: 80,
    discount: 0,
    total: 1830,
    paymentMethod: 'bKash',
    deliveryAddress:
      'Flat 4B, Green Valley Tower, Gulshan 2, Dhaka 1212, Bangladesh',
    placedAt: '2025-09-15T14:20:00',
    estimatedDelivery: '18-20 Sep, 2025',
    timeline: [
      {
        status: 'pending',
        label: 'Order Placed',
        date: '15 Sep, 2025',
        time: '02:20 PM',
      },
      {
        status: 'confirmed',
        label: 'Confirmed',
        date: '15 Sep, 2025',
        time: '03:00 PM',
      },
      {
        status: 'processing',
        label: 'Processing',
        date: '16 Sep, 2025',
        time: '10:00 AM',
      },
      {
        status: 'shipped',
        label: 'Shipped',
        date: '17 Sep, 2025',
        time: '11:30 AM',
      },
      {
        status: 'delivered',
        label: 'Delivered',
        date: '19 Sep, 2025',
        time: '04:15 PM',
        description: 'Package delivered to recipient',
      },
    ],
  },
  {
    id: 'ord-3',
    orderNumber: 'SHZ-2025-00125',
    status: 'cancelled',
    items: [
      {
        id: 'item-4',
        name: 'Maharaja Jamawar Border Kashmiri Pashmina Touch Shawl',
        image: IMAGES.new_arrival_4,
        size: 'Free Size',
        color: 'Off-White',
        quantity: 2,
        price: 1950,
      },
    ],
    subtotal: 3200,
    deliveryCharge: 120,
    discount: 640,
    total: 2680,
    paymentMethod: 'Cash on Delivery',
    deliveryAddress:
      'House 45, Road 8, Dhanmondi, Dhaka 1205, Bangladesh',
    placedAt: '2025-09-10T09:45:00',
    estimatedDelivery: '14-16 Sep, 2025',
    timeline: [
      {
        status: 'pending',
        label: 'Order Placed',
        date: '10 Sep, 2025',
        time: '09:45 AM',
      },
      {
        status: 'confirmed',
        label: 'Confirmed',
        date: '10 Sep, 2025',
        time: '10:30 AM',
      },
      {
        status: 'cancelled',
        label: 'Cancelled',
        date: '11 Sep, 2025',
        time: '08:00 AM',
        description: 'Cancelled by customer — reason: Changed my mind',
      },
    ],
  },
];

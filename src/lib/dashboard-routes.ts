import {
  LayoutDashboard,
  ShoppingBag,
  FileText,
  ShoppingCart,
  FolderTree,
  Warehouse,
  Ticket,
  Users,
  MessageSquare,
  BarChart3,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export interface DashboardNavItem {
  title: string;
  href: string;
  icon?: LucideIcon;
  items?: {
    title: string;
    href: string;
  }[];
}

export const dashboardRoutes: DashboardNavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Hero Banners',
    href: '/dashboard/hero',
    icon: Sparkles,
  },
  {
    title: 'Reports',
    href: '/dashboard/reports',
    icon: BarChart3,
  },
  {
    title: 'Orders',
    href: '/dashboard/orders',
    icon: ShoppingCart,
    items: [
      { title: 'All Orders', href: '/dashboard/orders' },
      { title: 'Create Order', href: '/dashboard/orders/new' },
    ],
  },
  {
    title: 'Products',
    href: '/dashboard/products',
    icon: ShoppingBag,
    items: [
      { title: 'All Products', href: '/dashboard/products' },
      { title: 'Add Product', href: '/dashboard/products/new' },
    ],
  },
  {
    title: 'Inventory',
    href: '/dashboard/inventory',
    icon: Warehouse,
  },
  {
    title: 'Coupons',
    href: '/dashboard/coupons',
    icon: Ticket,
    items: [
      { title: 'All Coupons', href: '/dashboard/coupons' },
      { title: 'Create Coupon', href: '/dashboard/coupons/new' },
    ],
  },
  {
    title: 'Customers',
    href: '/dashboard/customers',
    icon: Users,
  },
  {
    title: 'Reviews',
    href: '/dashboard/reviews',
    icon: MessageSquare,
  },
  {
    title: 'Categories',
    href: '/dashboard/categories',
    icon: FolderTree,
    items: [
      { title: 'All Categories', href: '/dashboard/categories' },
      { title: 'Add Category', href: '/dashboard/categories/new' },
    ],
  },
  {
    title: 'Blogs',
    href: '/dashboard/blogs',
    icon: FileText,
    items: [
      { title: 'All Blogs', href: '/dashboard/blogs' },
      { title: 'Add Blog', href: '/dashboard/blogs/new' },
    ],
  },
];


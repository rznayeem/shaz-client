import type { Metadata } from 'next';
import ShippingPolicyContent from '@/content/shipping-policy.mdx';
import { PolicyPageLayout } from '@/components/layout/PolicyPageLayout';
import { Truck, MapPin, Zap } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy | SHAZ — Nationwide Logistics',
  description:
    'Detailed shipping rates, delivery timelines, and courier policies for SHAZ. Inside Dhaka 80 TK (1-2 days), outside Dhaka 130 TK (3-5 days). Cash on Delivery nationwide across 64 districts.',
  openGraph: {
    title: 'Shipping & Delivery Policy | SHAZ',
    description:
      'Nationwide Bangladesh shipping rates, courier tracking, and same-day dispatch rules for SHAZ Kashmiri shawls & heritage apparel.',
    url: 'https://shazbd.com/shipping-policy',
  },
};

const toc = [
  { id: '1-shipping--delivery-overview', title: 'Shipping Overview' },
  { id: '2-delivery-zones-shipping-rates--estimated-timelines', title: 'Delivery Zones & Rates' },
  { id: '3-order-verification--confirmation', title: 'Order Verification' },
  { id: '4-cash-on-delivery-cod--payment-policies', title: 'COD & Payment Rules' },
  { id: '5-real-time-courier-tracking', title: 'Real-Time Tracking' },
  { id: '6-delivery-attempts--failed-deliveries', title: 'Delivery Attempts' },
  { id: '7-packaging--garment-quality-protection', title: 'Packaging Standards' },
  { id: '8-bulk-orders--custom-shipping', title: 'Bulk Orders' },
  { id: '9-shipping-inquiries--hotline', title: 'Shipping Inquiries' },
];

const stats = [
  {
    value: 'TK. 60',
    label: 'Inside Dhaka',
    desc: 'Rapid 1 – 2 business days doorstep courier delivery',
    icon: <Zap className="w-5 h-5" />,
  },
  {
    value: '64 Districts',
    label: 'Nationwide Delivery',
    desc: 'All divisions & upazilas covered with live tracking',
    icon: <MapPin className="w-5 h-5" />,
  },
  {
    value: '3:00 PM',
    label: 'Same-Day Dispatch',
    desc: 'Orders verified before 3:00 PM BST dispatch same day',
    icon: <Truck className="w-5 h-5" />,
  },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyPageLayout
      title="Shipping & Delivery Policy"
      subtitle="Transparent courier rates, reliable delivery timelines across all 64 districts of Bangladesh, and real-time consignment tracking for SHAZ orders."
      categoryBadge="SHAZ • Logistics & Delivery Terms"
      effectiveDate="October 2026"
      readTime="4 min read"
      version="v2.3"
      toc={toc}
      stats={stats}
    >
      <ShippingPolicyContent />
    </PolicyPageLayout>
  );
}

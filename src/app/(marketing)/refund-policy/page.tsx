import type { Metadata } from 'next';
import RefundPolicyContent from '@/content/refund-policy.mdx';
import { PolicyPageLayout } from '@/components/layout/PolicyPageLayout';
import { RotateCcw, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Return, Exchange & Refund Policy | SHAZ — 7-Day Guarantee',
  description:
    'SHAZ 7-Day hassle-free return and exchange policy. Quick replacements, doorstep courier pickup via Steadfast, and prompt refunds via bKash, Nagad, and cards.',
  openGraph: {
    title: 'Return & Refund Policy | SHAZ',
    description:
      '7-Day Return and Exchange Guarantee at SHAZ. Consumer rights aligned, quick refunds, and easy exchanges.',
    url: 'https://shazbd.com/refund-policy',
  },
};

const toc = [
  { id: '1-return--refund-commitment', title: 'Our Return Commitment' },
  { id: '2-conditions-for-return--exchange', title: 'Conditions for Return' },
  { id: '3-non-returnable--non-exchangeable-items', title: 'Non-Returnable Items' },
  { id: '4-return-reasons--shipping-cost-responsibility', title: 'Shipping Cost Responsibility' },
  { id: '5-step-by-step-return-process', title: 'Step-by-Step Process' },
  { id: '6-refund-methods--settlement-timelines', title: 'Refund Methods & Timelines' },
  { id: '7-order-cancellation-policy', title: 'Cancellation Policy' },
  { id: '8-return-hub-address--contact-information', title: 'Return Hub & Contacts' },
];

const stats = [
  {
    value: '7 Days',
    label: 'Return Window',
    desc: 'Hassle-free exchange or return within 7 calendar days',
    icon: <RotateCcw className="w-5 h-5" />,
  },
  {
    value: '3 – 5 Days',
    label: 'MFS Payout',
    desc: 'Direct refund to your bKash or Nagad wallet',
    icon: <CheckCircle2 className="w-5 h-5" />,
  },
  {
    value: '100% Free',
    label: 'Defect Protection',
    desc: 'SHAZ covers all shipping costs for defective or wrong items',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
];

export default function RefundPolicyPage() {
  return (
    <PolicyPageLayout
      title="Return, Exchange & Refund Policy"
      subtitle="Enjoy confidence with SHAZ's 7-Day Guarantee. Easy exchanges, doorstep reverse courier pickups, and rapid refund settlements across Bangladesh."
      categoryBadge="SHAZ • Customer Guarantee & Returns"
      effectiveDate="October 2026"
      readTime="5 min read"
      version="v2.5"
      toc={toc}
      stats={stats}
    >
      <RefundPolicyContent />
    </PolicyPageLayout>
  );
}

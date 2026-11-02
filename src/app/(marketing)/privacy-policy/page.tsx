import type { Metadata } from 'next';
import PrivacyPolicyContent from '@/content/privacy-policy.mdx';
import { PolicyPageLayout } from '@/components/layout/PolicyPageLayout';
import { ShieldCheck, Lock, EyeOff } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy | SHAZ — Luxury Kashmiri Shawls & Heritage Attire',
  description:
    'Read SHAZ official Privacy Policy. Learn how we protect your personal data, secure transactions via SSLCommerz, and safeguard your delivery information across Bangladesh.',
  openGraph: {
    title: 'Privacy Policy | SHAZ',
    description:
      'Official Privacy Policy and Data Protection standards of SHAZ.',
    url: 'https://shazbd.com/privacy-policy',
  },
};

const toc = [
  { id: '1-introduction--overview', title: 'Introduction & Overview' },
  { id: '2-information-we-collect', title: 'Information We Collect' },
  { id: '3-how-we-use-your-information', title: 'How We Use Your Information' },
  { id: '4-how-we-share-your-information', title: 'How We Share Your Information' },
  { id: '5-cookies--tracking-technologies', title: 'Cookies & Tracking' },
  { id: '6-data-security--storage', title: 'Data Security & Storage' },
  { id: '7-your-privacy-rights', title: 'Your Privacy Rights' },
  { id: '8-childrens-privacy', title: 'Children\'s Privacy' },
  { id: '9-policy-updates', title: 'Policy Updates' },
  { id: '10-contact-us--grievance-redressal', title: 'Contact & Grievances' },
];

const stats = [
  {
    value: '256-Bit',
    label: 'End-to-End Encryption',
    desc: 'TLS 1.3 secured checkout and transactions',
    icon: <Lock className="w-5 h-5" />,
  },
  {
    value: '0%',
    label: 'Data Selling',
    desc: 'We never sell your data to external advertisers',
    icon: <EyeOff className="w-5 h-5" />,
  },
  {
    value: '100%',
    label: 'Compliant Security',
    desc: 'Aligned with Bangladesh ICT Act & e-Commerce rules',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      title="Privacy Policy"
      subtitle="How SHAZ collects, safeguards, and respects your personal information across all browsing, ordering, and delivery channels in Bangladesh."
      categoryBadge="SHAZ • Legal & Data Protection"
      effectiveDate="October 2026"
      readTime="5 min read"
      version="v2.4"
      toc={toc}
      stats={stats}
    >
      <PrivacyPolicyContent />
    </PolicyPageLayout>
  );
}

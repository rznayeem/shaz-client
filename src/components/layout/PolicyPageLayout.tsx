'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Clock,
  Phone,
  Mail,
  MapPin,
  Share2,
  Printer,
  ChevronRight,
  Check,
  FileText,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';
import Container from '@/components/global/Container';

interface TocItem {
  id: string;
  title: string;
}

interface StatItem {
  label: string;
  value: string;
  desc: string;
  icon?: React.ReactNode;
}

interface PolicyPageLayoutProps {
  title: string;
  subtitle: string;
  categoryBadge: string;
  effectiveDate: string;
  readTime: string;
  version: string;
  stats?: StatItem[];
  toc: TocItem[];
  children: React.ReactNode;
}

const policyNavLinks = [
  {
    title: 'Privacy Policy',
    href: '/privacy-policy',
    icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    desc: 'Data protection, cookies, and privacy rights',
  },
  {
    title: 'Shipping & Delivery',
    href: '/shipping-policy',
    icon: <Truck className="w-4 h-4 shrink-0" />,
    desc: 'Courier rates, timelines, and tracking',
  },
  {
    title: 'Return & Refund',
    href: '/refund-policy',
    icon: <RotateCcw className="w-4 h-4 shrink-0" />,
    desc: '7-day returns, conditions, and payout methods',
  },
];

export function PolicyPageLayout({
  title,
  subtitle,
  categoryBadge,
  effectiveDate,
  readTime,
  version,
  stats,
  toc,
  children,
}: PolicyPageLayoutProps) {
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Page URL copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="bg-[#FAF8F5]/80 dark:bg-background min-h-screen py-37">
      <Container>
        {/* ── Breadcrumb ── */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-neutral-500 mb-6 font-medium"
        >
          <Link
            href="/"
            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-neutral-600 dark:text-neutral-400">
            Legal & Customer Policies
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-[#54231F] font-semibold">{title}</span>
        </nav>

        {/* ── Hero Section ── */}
        <header className="relative bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-10 lg:p-12 mb-8 shadow-xs overflow-hidden">
          {/* Subtle decorative background watermark */}
          <div className="absolute -right-8 -bottom-10 select-none pointer-events-none opacity-[0.03] dark:opacity-[0.05] text-neutral-900 dark:text-white font-extrabold text-[180px] leading-none">
            SHAZ
          </div>

          <div className="relative z-10 max-w-4xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F1E8] text-[#54231F] border border-[#54231F]/25 text-xs font-semibold tracking-wide uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#54231F] animate-pulse"></span>
              {categoryBadge}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white leading-[1.15]">
              {title}
            </h1>

            {/* Subtitle */}
            <p className="mt-4 text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-3xl">
              {subtitle}
            </p>

            {/* Metadata Bar */}
            <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#54231F]" />
                  <span>Effective: {effectiveDate}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#54231F]" />
                  <span>Version: {version}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>{readTime}</span>
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-[#54231F]/50 transition-all cursor-pointer font-medium"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-[#54231F]/50 transition-all cursor-pointer font-medium"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* ── Highlight Stats Row (if provided) ── */}
        {stats && stats.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-5 shadow-xs flex items-start gap-4 hover:border-[#54231F]/40 transition-colors"
              >
                {stat.icon && (
                  <div className="w-10 h-10 rounded-xl bg-[#F5F1E8] text-[#54231F] flex items-center justify-center shrink-0">
                    {stat.icon}
                  </div>
                )}
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
                    {stat.value}
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#54231F] mt-0.5">
                    {stat.label}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    {stat.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Main Two-Column Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Sidebar (Sticky on Desktop, 4 cols) ── */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Table of Contents Card */}
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-5 shadow-xs">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-[#54231F] mb-3 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                Table of Contents
              </h3>
              <nav className="flex flex-col space-y-1">
                {toc.map((item, idx) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="group flex items-start gap-2 py-1.5 px-2 rounded-lg text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors"
                  >
                    <span className="text-[#54231F] font-mono text-xs w-4 shrink-0 mt-0.5">
                      {idx + 1}.
                    </span>
                    <span className="line-clamp-1 group-hover:translate-x-0.5 transition-transform">
                      {item.title}
                    </span>
                  </a>
                ))}
              </nav>
            </div>

            {/* Policy Switcher Quick Links */}
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-5 shadow-xs">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-neutral-500 mb-3">
                All Legal Policies
              </h3>
              <div className="space-y-2">
                {policyNavLinks.map(pLink => {
                  const isActive = pathname === pLink.href;
                  return (
                    <Link
                      key={pLink.href}
                      href={pLink.href}
                      className={`block p-3 rounded-xl border text-xs transition-all ${
                        isActive
                          ? 'border-[#54231F] bg-[#F5F1E8]/50 text-neutral-900 dark:text-white font-semibold'
                          : 'border-neutral-200/60 dark:border-neutral-800 hover:border-[#54231F]/50 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-white">
                          <span
                            className={
                              isActive ? 'text-[#54231F]' : 'text-neutral-400'
                            }
                          >
                            {pLink.icon}
                          </span>
                          {pLink.title}
                        </span>
                        {isActive && (
                          <span className="text-[10px] bg-[#54231F] text-white px-1.5 py-0.5 rounded-full font-medium">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-neutral-500 line-clamp-1">
                        {pLink.desc}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Quick Support Card */}
            <div className="bg-linear-to-br from-[#1E0E0C] to-[#2D1613] text-white rounded-2xl p-5 shadow-xs">
              <div className="flex items-center gap-2 text-[#D4A373] text-xs font-bold uppercase tracking-wider mb-2">
                <HelpCircle className="w-4 h-4" />
                Need Assistance?
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                Have questions about your order, return status, or personal
                data? Contact our dedicated SHAZ customer care team.
              </p>
              <div className="space-y-2.5 text-xs">
                <a
                  href="tel:+8801752375728"
                  className="flex items-center gap-2.5 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span className="font-mono font-medium">01752-375728</span>
                </a>
                <a
                  href="mailto:shazbd@gmail.com"
                  className="flex items-center gap-2.5 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span>shazbd@gmail.com</span>
                </a>
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white/5 text-neutral-300">
                  <MapPin className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span>Dhaka, Bangladesh</span>
                </div>
              </div>
              <Link
                href="/contact"
                className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2 px-3 bg-[#54231F] hover:bg-[#3D1815] text-white text-xs font-semibold rounded-xl transition-colors"
              >
                <span>Open Contact Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>

          {/* ── Right Content Area (8 cols) ── */}
          <main className="lg:col-span-8">
            <article className="bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-10 lg:p-12 shadow-xs">
              <div className="prose prose-neutral dark:prose-invert max-w-none">
                {children}
              </div>

              {/* ── Bottom Section: Policy Guarantee & Confirmation ── */}
              <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800">
                <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900 dark:text-white">
                        SHAZ Trust & Safety Commitment
                      </h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Governed by the Consumers' Right Protection Act, 2009 &
                        Ministry of Commerce E-Commerce Directives.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#54231F] hover:underline shrink-0"
                  >
                    <span>Contact Grievance Officer</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          </main>
        </div>
      </Container>
    </div>
  );
}

import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export function Callout({
  type = 'info',
  title,
  children,
}: {
  type?: 'info' | 'warning' | 'success' | 'danger';
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: {
      border: 'border-blue-200 dark:border-blue-900/50',
      bg: 'bg-blue-50/70 dark:bg-blue-950/20',
      iconColor: 'text-blue-600 dark:text-blue-400',
      titleColor: 'text-blue-950 dark:text-blue-200',
      textColor: 'text-blue-900/90 dark:text-blue-300',
      icon: <Info className="w-5 h-5 shrink-0" />,
    },
    warning: {
      border: 'border-amber-200 dark:border-amber-900/50',
      bg: 'bg-amber-50/70 dark:bg-amber-950/20',
      iconColor: 'text-amber-600 dark:text-amber-400',
      titleColor: 'text-amber-950 dark:text-amber-200',
      textColor: 'text-amber-900/90 dark:text-amber-300',
      icon: <AlertCircle className="w-5 h-5 shrink-0" />,
    },
    success: {
      border: 'border-emerald-200 dark:border-emerald-900/50',
      bg: 'bg-emerald-50/70 dark:bg-emerald-950/20',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      titleColor: 'text-emerald-950 dark:text-emerald-200',
      textColor: 'text-emerald-900/90 dark:text-emerald-300',
      icon: <CheckCircle2 className="w-5 h-5 shrink-0" />,
    },
    danger: {
      border: 'border-rose-200 dark:border-rose-900/50',
      bg: 'bg-rose-50/70 dark:bg-rose-950/20',
      iconColor: 'text-rose-600 dark:text-rose-400',
      titleColor: 'text-rose-950 dark:text-rose-200',
      textColor: 'text-rose-900/90 dark:text-rose-300',
      icon: <ShieldAlert className="w-5 h-5 shrink-0" />,
    },
  }[type];

  return (
    <div
      className={`my-6 rounded-2xl border p-4 sm:p-5 ${styles.border} ${styles.bg} transition-all`}
    >
      <div className="flex items-start gap-3.5">
        <div className={`mt-0.5 ${styles.iconColor}`}>{styles.icon}</div>
        <div className="flex-1 min-w-0">
          {title && (
            <h4
              className={`font-semibold text-sm sm:text-base mb-1.5 ${styles.titleColor}`}
            >
              {title}
            </h4>
          )}
          <div
            className={`text-[13px] sm:text-[14px] leading-relaxed [&>p]:m-0 ${styles.textColor}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PolicyGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 not-prose">
      {children}
    </div>
  );
}

export function PolicyCard({
  title,
  badge,
  children,
  highlight,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 transition-all ${
        highlight
          ? 'border-[#54231F]/40 bg-gradient-to-br from-[#54231F]/5 via-transparent to-[#54231F]/10 shadow-sm'
          : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/50'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <h4 className="font-semibold text-sm text-neutral-900 dark:text-white">
          {title}
        </h4>
        {badge && (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#54231F]/15 text-[#54231F] dark:bg-[#54231F]/25 uppercase tracking-wide">
            {badge}
          </span>
        )}
      </div>
      <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function QuickSteps({
  steps,
}: {
  steps: { title: string; desc: string }[];
}) {
  return (
    <div className="my-6 space-y-3 not-prose">
      {steps.map((step, idx) => (
        <div
          key={idx}
          className="flex items-start gap-3.5 p-4 rounded-xl border border-neutral-200/70 dark:border-neutral-800 bg-white dark:bg-neutral-900/40"
        >
          <div className="w-7 h-7 rounded-full bg-[#54231F] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
            {idx + 1}
          </div>
          <div>
            <h5 className="font-semibold text-sm text-neutral-900 dark:text-white">
              {step.title}
            </h5>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5 leading-relaxed">
              {step.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

const customComponents: MDXComponents = {
  h1: ({ children, ...props }) => (
    <h1
      className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white mt-10 mb-4 first:mt-0"
      {...props}
    >
      {children}
    </h1>
  ),
  h2: ({ children, id, ...props }) => (
    <h2
      id={id}
      className="group text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-white mt-10 mb-4 pt-4 border-t border-neutral-150 dark:border-neutral-800 flex items-center gap-2 scroll-mt-24"
      {...props}
    >
      <span className="w-1.5 h-6 bg-[#54231F] rounded-full inline-block shrink-0"></span>
      <span className="flex-1">{children}</span>
    </h2>
  ),
  h3: ({ children, id, ...props }) => (
    <h3
      id={id}
      className="text-lg sm:text-xl font-semibold text-neutral-900 dark:text-neutral-100 mt-6 mb-2.5 scroll-mt-24"
      {...props}
    >
      {children}
    </h3>
  ),
  h4: ({ children, ...props }) => (
    <h4
      className="text-base font-semibold text-neutral-800 dark:text-neutral-200 mt-4 mb-2"
      {...props}
    >
      {children}
    </h4>
  ),
  p: ({ children, ...props }) => (
    <p
      className="text-[14px] sm:text-[15px] text-neutral-600 dark:text-neutral-300 leading-[180%] mb-4"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="my-4 space-y-2 text-[14px] sm:text-[15px] text-neutral-600 dark:text-neutral-300 pl-2 list-none"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="my-4 space-y-2.5 text-[14px] sm:text-[15px] text-neutral-600 dark:text-neutral-300 list-decimal pl-5 marker:text-[#54231F] marker:font-bold"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="flex items-start gap-2.5 leading-relaxed" {...props}>
      <span className="text-[#54231F] font-bold mt-1 text-base leading-none select-none">
        •
      </span>
      <span className="flex-1">{children}</span>
    </li>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="my-6 border-l-4 border-[#54231F] bg-[#F5F1E8]/60 dark:bg-[#54231F]/10 rounded-r-xl px-5 py-3.5 text-neutral-700 dark:text-neutral-300 italic text-[14px] sm:text-[15px]"
      {...props}
    >
      {children}
    </blockquote>
  ),
  table: ({ children, ...props }) => (
    <div className="my-6 w-full overflow-x-auto rounded-2xl border border-neutral-200/80 dark:border-neutral-800 shadow-xs">
      <table className="w-full text-left text-[13px] sm:text-[14px] border-collapse" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }) => (
    <thead
      className="bg-neutral-100/80 dark:bg-neutral-800/80 text-neutral-900 dark:text-neutral-100 font-semibold uppercase text-xs tracking-wider"
      {...props}
    >
      {children}
    </thead>
  ),
  tbody: ({ children, ...props }) => (
    <tbody
      className="divide-y divide-neutral-200/60 dark:divide-neutral-800 text-neutral-700 dark:text-neutral-300"
      {...props}
    >
      {children}
    </tbody>
  ),
  tr: ({ children, ...props }) => (
    <tr
      className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors"
      {...props}
    >
      {children}
    </tr>
  ),
  th: ({ children, ...props }) => (
    <th className="py-3 px-4 font-semibold text-neutral-900 dark:text-white" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td className="py-3.5 px-4" {...props}>
      {children}
    </td>
  ),
  hr: (props) => (
    <hr className="my-8 border-neutral-200 dark:border-neutral-800" {...props} />
  ),
  a: ({ href, children, ...props }) => {
    const isInternal = href && (href.startsWith('/') || href.startsWith('#'));
    if (isInternal) {
      return (
        <Link
          href={href}
          className="text-[#54231F] font-medium hover:underline inline-flex items-center gap-0.5"
          {...props}
        >
          {children}
        </Link>
      );
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#54231F] font-medium hover:underline inline-flex items-center gap-1"
        {...props}
      >
        <span>{children}</span>
        <ExternalLink className="w-3 h-3 inline shrink-0 opacity-70" />
      </a>
    );
  },
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-neutral-900 dark:text-white" {...props}>
      {children}
    </strong>
  ),
  Callout,
  PolicyGrid,
  PolicyCard,
  QuickSteps,
};

export function useMDXComponents(components: MDXComponents = {}): MDXComponents {
  return {
    ...customComponents,
    ...components,
  };
}

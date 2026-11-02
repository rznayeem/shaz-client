'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, BadgeCheck } from 'lucide-react';
import type { ProductDetail } from '@/types/productDetail';
import type { Review, ReviewSummary } from '@/types/review';
import ReviewSummaryBar from './ReviewSummaryBar';
import ReviewModal from './ReviewModal';
import SizeGuideTable from './SizeGuideTable';
import { normalizeSizeChart } from '@/lib/sizeChart';
import { getProductDeliveryOptions, deliveryNotes as defaultDeliveryNotes } from '@/data/deliveryData';

// ─── Tab Keys ───────────────────────────────────────────────────
type TabKey = 'description' | 'delivery' | 'reviews';

interface TabConfig {
  key: TabKey;
  label: string;
  count?: number;
}

// ─── Props ──────────────────────────────────────────────────────
interface Props {
  product: ProductDetail;
  reviews: Review[];
  reviewSummary: ReviewSummary | null;
  deliveryOptions?: {
    region: string;
    duration: string;
    cost: string;
  }[];
  deliveryNotes?: string[];
  sessionUser?: { name?: string; email?: string } | null;
}

// ─── Description Tab Content ────────────────────────────────────
const DescriptionContent: React.FC<{ product: ProductDetail }> = ({
  product,
}) => {
  const chart = normalizeSizeChart(product.sizeChart, product.title);

  return (
    <div className={`flex flex-col ${chart ? 'lg:flex-row gap-8 sm:gap-10 lg:gap-16' : 'max-w-4xl'}`}>
      {/* Left: Text Content */}
      <div className="flex-1">
        <h3 className="text-[18px] sm:text-[20px] font-semibold text-foreground leading-normal mb-3 sm:mb-4">
          {product.title}
        </h3>
        <div className="flex flex-col gap-3.5 sm:gap-4">
          {product.descriptionParagraphs.map((paragraph, index) => (
            <p
              key={index}
              className="text-[14px] sm:text-[15px] text-paragraph leading-[170%]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* Right: Dynamic Size Chart */}
      {chart && (
        <div className="w-full lg:max-w-xl xl:max-w-2xl shrink-0">
          <SizeGuideTable chart={chart} />
        </div>
      )}
    </div>
  );
};

// ─── Delivery Tab Content ───────────────────────────────────────
const DeliveryContent: React.FC<{
  options?: Props['deliveryOptions'];
  notes?: string[];
}> = ({ options = [], notes = [] }) => (
  <div className="flex flex-col gap-6 sm:gap-8">
    <div className="overflow-x-auto rounded-lg border border-[#EFEFEF] dark:border-border">
      <table className="w-full text-[13px] sm:text-[14px] min-w-[320px]">
        <thead>
          <tr className="bg-[#F5F5F5] dark:bg-muted/40">
            <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-left font-semibold text-foreground uppercase tracking-wider">
              Region
            </th>
            <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-left font-semibold text-foreground uppercase tracking-wider">
              Duration
            </th>
            <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-left font-semibold text-foreground uppercase tracking-wider">
              Cost
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0F0F0] dark:divide-border/40">
          {(options || []).map((option) => (
            <tr key={option.region}>
              <td className="py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-foreground">
                {option.region}
              </td>
              <td className="py-2.5 px-3 sm:py-3 sm:px-4 text-paragraph">{option.duration}</td>
              <td className="py-2.5 px-3 sm:py-3 sm:px-4 font-semibold text-foreground">{option.cost}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div>
      <h4 className="text-[13px] sm:text-[14px] font-semibold text-foreground uppercase tracking-wider mb-2.5 sm:mb-3">
        Important Notes
      </h4>
      <ul className="flex flex-col gap-2">
        {notes.map((note, index) => (
          <li
            key={index}
            className="text-[13px] sm:text-[14px] text-paragraph leading-[170%] flex items-start gap-2"
          >
            <span className="text-[#54231F] mt-1.5">•</span>
            {note}
          </li>
        ))}
      </ul>
      <div className="mt-4 pt-3 border-t border-[#EFEFEF] dark:border-border flex flex-wrap items-center gap-3 sm:gap-4 text-[12px] sm:text-[13px] text-paragraph">
        <span>Need full courier details? <Link href="/shipping-policy" className="text-[#54231F] font-medium hover:underline">Read Shipping Policy &rarr;</Link></span>
        <span className="hidden sm:inline text-neutral-300">&bull;</span>
        <span>Need to exchange size? <Link href="/refund-policy" className="text-[#54231F] font-medium hover:underline">Read 7-Day Refund Policy &rarr;</Link></span>
      </div>
    </div>
  </div>
);

// ─── Reviews Tab Content ────────────────────────────────────────
const ReviewsContent: React.FC<{
  reviews: Review[];
  reviewSummary: ReviewSummary | null;
  productSlug: string;
  productTitle: string;
  sessionUser?: { name?: string; email?: string } | null;
}> = ({ reviews, reviewSummary, productSlug, productTitle, sessionUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const summary = reviewSummary || {
    averageRating: 0,
    totalReviews: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Summary Bar */}
      <ReviewSummaryBar
        summary={summary}
        onWriteReview={() => setIsModalOpen(true)}
      />

      {/* Review List */}
      {reviews.length === 0 ? (
        <p className="text-[14px] sm:text-[15px] text-paragraph py-8 text-center">
          No reviews yet. Be the first to review this product!
        </p>
      ) : (
        reviews.map((review, idx) => (
          <div
            key={review._id || (review as any).id || `review-${idx}`}
            className="border-b border-[#F0F0F0] pb-6 last:border-0"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[14px] sm:text-[15px] font-medium text-foreground">
                  {review.reviewerName}
                </span>
                {review.isVerifiedPurchase && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    <BadgeCheck size={12} />
                    Verified Purchase
                  </span>
                )}
              </div>
              <span className="text-[12px] sm:text-[13px] text-paragraph">
                {new Date(review.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="flex items-center gap-0.5 mb-2 sm:mb-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={
                    i < review.rating
                      ? 'fill-[#F5A623] text-[#F5A623]'
                      : 'fill-gray-200 text-gray-200'
                  }
                />
              ))}
            </div>
            {review.title && (
              <p className="text-[13px] sm:text-[14px] font-medium text-foreground mb-1">
                {review.title}
              </p>
            )}
            <p className="text-[13px] sm:text-[14px] text-paragraph leading-[170%]">
              {review.content}
            </p>
          </div>
        ))
      )}

      {/* Review Modal */}
      <ReviewModal
        productSlug={productSlug}
        productTitle={productTitle}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sessionUser={sessionUser}
      />
    </div>
  );
};

// ─── Main Component ─────────────────────────────────────────────
const ProductDetailTabs: React.FC<Props> = ({
  product,
  reviews,
  reviewSummary,
  deliveryOptions,
  deliveryNotes,
  sessionUser,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('description');

  const tabs: TabConfig[] = [
    { key: 'description', label: 'DESCRIPTION' },
    { key: 'delivery', label: 'DELIVERY OPTIONS' },
    {
      key: 'reviews',
      label: 'REVIEWS',
      count: reviewSummary?.totalReviews ?? reviews.length,
    },
  ];

  return (
    <div className="mt-10 sm:mt-16">
      {/* Tab Headers */}
      <div className="flex items-center gap-6 sm:gap-10 border-b border-[#E5E5E5] overflow-x-auto scrollbar-none whitespace-nowrap px-1 sm:px-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`pb-3 sm:pb-4 text-[13px] sm:text-[14px] font-medium uppercase tracking-wider transition-colors relative shrink-0 ${
              activeTab === tab.key
                ? 'text-foreground'
                : 'text-paragraph hover:text-foreground'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && ` (${tab.count})`}

            {/* Active indicator */}
            {activeTab === tab.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="pt-6 sm:pt-8 pb-4">
        {activeTab === 'description' && (
          <DescriptionContent product={product} />
        )}
        {activeTab === 'delivery' && (
          <DeliveryContent
            options={deliveryOptions || getProductDeliveryOptions(product.deliveryRates)}
            notes={deliveryNotes || defaultDeliveryNotes}
          />
        )}
        {activeTab === 'reviews' && (
          <ReviewsContent
            reviews={reviews}
            reviewSummary={reviewSummary}
            productSlug={product.slug}
            productTitle={product.title}
            sessionUser={sessionUser}
          />
        )}
      </div>
    </div>
  );
};

export default ProductDetailTabs;

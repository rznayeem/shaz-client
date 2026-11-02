'use client';

import React from 'react';
import { Star } from 'lucide-react';
import type { ReviewSummary } from '@/types/review';

interface Props {
  summary: ReviewSummary;
  onWriteReview: () => void;
}

const ReviewSummaryBar: React.FC<Props> = ({ summary, onWriteReview }) => {
  const { averageRating, totalReviews, distribution } = summary;
  const stars = [5, 4, 3, 2, 1] as const;

  return (
    <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 mb-6 sm:mb-8">
      {/* Left: Average */}
      <div className="flex flex-col items-center gap-2 shrink-0">
        <span className="text-[40px] sm:text-[48px] font-bold leading-none text-foreground">
          {averageRating > 0 ? averageRating.toFixed(1) : '—'}
        </span>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={16}
              className={
                i < Math.round(averageRating)
                  ? 'fill-[#F5A623] text-[#F5A623]'
                  : 'fill-gray-200 text-gray-200'
              }
            />
          ))}
        </div>
        <span className="text-[12px] sm:text-[13px] text-paragraph">
          {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
        </span>
        <button
          onClick={onWriteReview}
          className="mt-2 px-5 sm:px-6 py-2 sm:py-2.5 text-[12px] sm:text-[13px] font-medium uppercase tracking-wider bg-foreground text-background hover:bg-foreground/90 transition-colors cursor-pointer rounded-xs"
        >
          Write a Review
        </button>
      </div>

      {/* Right: Distribution bars */}
      <div className="flex-1 flex flex-col gap-2 justify-center">
        {stars.map((star) => {
          const count = distribution[star] || 0;
          const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

          return (
            <div key={star} className="flex items-center gap-3">
              <span className="text-[13px] text-paragraph w-6 text-right shrink-0">
                {star}★
              </span>
              <div className="flex-1 bg-[#F0F0F0] h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#F5A623] h-full rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-[12px] text-paragraph w-8 text-right tabular-nums shrink-0">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewSummaryBar;

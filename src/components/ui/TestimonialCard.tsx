import React from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import type { Testimonial } from '@/data/testimonialData';

const TestimonialCard: React.FC<Testimonial> = ({
  name,
  location,
  rating,
  review,
  product,
}) => {
  return (
    <div className="flex flex-col justify-between border border-[#E5E5E5] rounded-lg p-4 sm:p-6 h-full">
      {/* Header: Name, Location & Stars */}
      <div>
        <div className="flex items-center justify-between mb-4 sm:mb-9">
          <p className="text-[13px] sm:text-[14px] font-medium text-foreground">
            {name},{' '}
            <span className="text-paragraph font-normal">{location}</span>
          </p>
          <div className="flex items-center gap-0.5">
            {Array.from({ length: rating }).map((_, i) => (
              <Star
                key={i}
                size={14}
                className="fill-[#F5A623] text-[#F5A623]"
              />
            ))}
          </div>
        </div>

        {/* Review Text */}
        <p className="text-[14px] sm:text-[18px] font-medium leading-[148%] text-foreground">
          {review}
        </p>
      </div>

      <hr className="my-4 sm:my-8 border-t border-gray-100" />

      {/* Product Info */}
      <div className="flex items-center gap-3">
        <div className="relative w-12 h-12 sm:w-15 sm:h-15 aspect-square rounded-[8px] overflow-hidden shrink-0 bg-gray-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 48px, 60px"
          />
        </div>
        <div>
          <p className="text-[13px] sm:text-[16px] font-normal text-foreground leading-normal line-clamp-1">
            {product.name}
          </p>
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] sm:text-[16px] font-medium text-foreground leading-normal">
              TK.{' '}
              {product.price.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            {product.originalPrice && (
              <span className="text-[11px] sm:text-[12px] text-paragraph line-through">
                TK. {product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;

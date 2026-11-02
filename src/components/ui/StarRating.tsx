'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  size?: number;
  readonly?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  value,
  onChange,
  size = 20,
  readonly = false,
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => {
        const starValue = i + 1;
        const isFilled = readonly
          ? starValue <= value
          : starValue <= (hoverValue || value);

        return (
          <button
            key={i}
            type="button"
            disabled={readonly}
            className={`transition-transform ${
              readonly
                ? 'cursor-default'
                : 'cursor-pointer hover:scale-110 active:scale-95'
            }`}
            onClick={() => onChange?.(starValue)}
            onMouseEnter={() => !readonly && setHoverValue(starValue)}
            onMouseLeave={() => !readonly && setHoverValue(0)}
          >
            <Star
              size={size}
              className={`transition-colors ${
                isFilled
                  ? 'fill-[#F5A623] text-[#F5A623]'
                  : 'fill-gray-200 text-gray-200'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;

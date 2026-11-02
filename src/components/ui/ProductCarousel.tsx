'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ui/ProductCard';
import type { Product } from '@/types/product';

interface Props {
  products: Product[];
}

const ProductCarousel: React.FC<Props> = ({ products }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true,
  });

  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

  const scrollPrev = useCallback(
    () => emblaApi && emblaApi.scrollPrev(),
    [emblaApi],
  );
  const scrollNext = useCallback(
    () => emblaApi && emblaApi.scrollNext(),
    [emblaApi],
  );

  const onSelect = useCallback((emblaApi: any) => {
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('select', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div className="relative group">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-3 sm:-ml-4">
          {products.map((product, i) => (
            <div
              key={i}
              className="pl-3 sm:pl-4 min-w-0 shrink-0 basis-[68%] xs:basis-[55%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
            >
              <ProductCard {...product} />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons (Desktop/Tablet) */}
      <button
        onClick={scrollPrev}
        disabled={prevBtnDisabled}
        className={`hidden md:flex absolute left-0 top-[40%] -translate-y-1/2 md:-translate-x-full w-10 h-10 bg-white rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.1)] items-center justify-center text-gray-600 transition-all hover:text-gray-900 hover:scale-110 disabled:opacity-0 disabled:pointer-events-none z-10`}
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} strokeWidth={1.5} />
      </button>

      <button
        onClick={scrollNext}
        disabled={nextBtnDisabled}
        className={`hidden md:flex absolute right-0 top-[40%] -translate-y-1/2 md:translate-x-full w-10 h-10 bg-white rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.1)] items-center justify-center text-gray-600 transition-all hover:text-gray-900 hover:scale-110 disabled:opacity-0 disabled:pointer-events-none z-10`}
        aria-label="Next slide"
      >
        <ChevronRight size={24} strokeWidth={1.5} />
      </button>
    </div>
  );
};

export default ProductCarousel;

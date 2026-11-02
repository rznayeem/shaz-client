'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import TestimonialCard from '@/components/ui/TestimonialCard';
import type { Testimonial } from '@/data/testimonialData';

interface Props {
  testimonials: Testimonial[];
}

const TestimonialCarousel: React.FC<Props> = ({ testimonials }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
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
    <div>
      {/* Header Row */}
      <div className="flex items-center justify-between mb-5 sm:mb-8">
        <h2 className="text-[18px] sm:text-[22px] md:text-[28px] font-medium leading-normal text-foreground uppercase">
          WHAT OUR CUSTOMERS SAY
        </h2>

        {/* Navigation Arrows */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={scrollPrev}
            disabled={prevBtnDisabled}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-foreground disabled:text-gray-300 transition-colors"
            aria-label="Previous testimonial"
          >
            <ArrowLeft className="w-5 h-5 sm:w-5.5 sm:h-5.5" strokeWidth={1.5} />
          </button>
          <button
            onClick={scrollNext}
            disabled={nextBtnDisabled}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-foreground disabled:text-gray-300 transition-colors"
            aria-label="Next testimonial"
          >
            <ArrowRight className="w-5 h-5 sm:w-5.5 sm:h-5.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Carousel */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-3 sm:-ml-4">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="pl-3 sm:pl-4 min-w-0 shrink-0 basis-[88%] xs:basis-[78%] sm:basis-1/2 lg:basis-1/3"
            >
              <TestimonialCard {...testimonial} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TestimonialCarousel;

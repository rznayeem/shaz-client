'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Container from '@/components/global/Container';
import { HeroConfigData, DEFAULT_HERO_CLIENT_CONFIG } from '@/types/hero';

interface HeroProps {
  config?: HeroConfigData | null;
}

export default function Hero({ config: initialConfig }: HeroProps) {
  const config = initialConfig || DEFAULT_HERO_CLIENT_CONFIG;
  const activeSlides = (config.slides || []).filter(s => s.isActive !== false);
  const slides =
    activeSlides.length > 0 ? activeSlides : DEFAULT_HERO_CLIENT_CONFIG.slides;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const card1 = config.card1 || DEFAULT_HERO_CLIENT_CONFIG.card1;
  const card2 = config.card2 || DEFAULT_HERO_CLIENT_CONFIG.card2;

  const nextSlide = useCallback(() => {
    setCurrentSlide(prev => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Autoplay timer with pause on hover
  useEffect(() => {
    if (!config.autoplay || isHovered || slides.length <= 1) return;

    const timer = setInterval(() => {
      nextSlide();
    }, config.autoplayInterval || 5000);

    return () => clearInterval(timer);
  }, [
    config.autoplay,
    config.autoplayInterval,
    isHovered,
    nextSlide,
    slides.length,
  ]);

  // Touch Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    touchStartX.current = null;
  };

  const gradientOverlay = {
    background: `linear-gradient(90deg, rgba(62, 24, 20, ${(config.overlayOpacity || 85) / 100}) 0%, rgba(74, 38, 32, 0.25) 62.02%, rgba(0, 0, 0, 0) 100%)`,
  };

  return (
    <section className="pt-37">
      <Container>
        <div className="flex flex-col lg:flex-row gap-2.5 w-full justify-center">
          {/* ─── Left Large Product Banner (Carousel) ─────────────── */}
          <div
            className="relative w-full lg:w-218.25 h-[380px] xs:h-[420px] sm:h-125 lg:h-150 rounded-[12px] overflow-hidden group select-none shadow-sm"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Carousel Slides */}
            {slides.map((slide, index) => {
              const isActive = index === currentSlide;
              const productUrl = `/product/${slide.productSlug}`;

              return (
                <div
                  key={slide.id || index}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    isActive
                      ? 'opacity-100 z-10 pointer-events-auto'
                      : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {/* Background Image */}
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority={index === 0}
                    className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                    sizes="(max-width: 1024px) 100vw, 873px"
                  />

                  {/* Gradient Overlay */}
                  <div
                    className="absolute inset-0 z-10 pointer-events-none"
                    style={gradientOverlay}
                  />

                  {/* Slide Content */}
                  <div className="absolute inset-0 z-20 flex flex-col justify-center px-5 sm:px-8 md:px-14">
                    {/* Optional Promotional Badge */}
                    {config.enableBadges && slide.badge && (
                      <div className="inline-flex items-center gap-1.5 w-fit px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-medium tracking-wider uppercase mb-3 sm:mb-4 border border-white/30 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <Sparkles className="h-3 w-3 text-amber-300" />
                        <span>{slide.badge}</span>
                      </div>
                    )}

                    {/* Headline */}
                    <h1 className="text-white text-[24px] xs:text-[30px] sm:text-[38px] md:text-[46px] font-semibold leading-[1.15] tracking-tight mb-2.5 sm:mb-4 max-w-xl whitespace-pre-line drop-shadow-xs">
                      {slide.title}
                    </h1>

                    {/* Subtitle / Product Highlight */}
                    {slide.subtitle && (
                      <p className="text-white/85 text-xs sm:text-sm md:text-base font-normal max-w-md mb-4 sm:mb-6 leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {slide.subtitle}
                      </p>
                    )}

                    {/* Price Tag if available */}
                    {slide.price && slide.price > 0 && (
                      <div className="flex items-baseline gap-2 mb-4 sm:mb-8">
                        <span className="text-white font-bold text-lg sm:text-2xl tabular-nums">
                          ৳{slide.price.toLocaleString('en-IN')}
                        </span>
                        {slide.originalPrice &&
                          slide.originalPrice > slide.price && (
                            <span className="text-white/60 line-through text-xs sm:text-sm tabular-nums">
                              ৳{slide.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                      </div>
                    )}

                    {/* Shop Now CTA Button -> Direct to Product Details Page */}
                    <div className="pt-1 sm:pt-2">
                      <Link
                        href={productUrl}
                        className="inline-flex items-center text-white text-[13px] sm:text-[15px] font-semibold group/link w-fit pb-1 border-b-2 border-white hover:text-amber-200 hover:border-amber-200 transition-all duration-200"
                      >
                        <span>{slide.buttonText || 'Shop Now'}</span>
                        <ArrowRight className="ml-1.5 sm:ml-2 w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover/link:translate-x-1.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Navigation Arrows (Show on Desktop/Tablet Hover) */}
            {slides.length > 1 && (
              <div className="hidden sm:flex absolute inset-y-0 inset-x-4 z-30 items-center justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    prevSlide();
                  }}
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-black/50 transition-all hover:scale-105 active:scale-95"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    nextSlide();
                  }}
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-black/50 transition-all hover:scale-105 active:scale-95"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Carousel Slide Indicators */}
            {slides.length > 1 && (
              <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-8 z-30 flex items-center gap-1.5 sm:gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentSlide(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentSlide
                        ? 'w-5 sm:w-7 bg-white shadow-xs'
                        : 'w-1.5 sm:w-2 bg-white/40 hover:bg-white/70'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* ─── Right Column: Two Category Banners ────────────────── */}
          <div className="flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-col gap-2.5 w-full lg:w-109.25">
            {/* Top Right Category Card */}
            <div className="relative w-full h-48 xs:h-56 sm:h-64 lg:h-73.75 rounded-[12px] overflow-hidden group shadow-sm">
              <Image
                src={card1.image}
                alt={card1.title.replace('\n', ' ')}
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 437px"
              />
              {/* Gradient Overlay */}
              <div
                className="absolute inset-0 z-10 pointer-events-none"
                style={gradientOverlay}
              />

              {/* Content */}
              <div className="absolute inset-0 z-20 flex flex-col justify-center px-5 sm:px-8 md:px-10">
                {config.enableBadges && card1.badge && (
                  <span className="w-fit text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-300 bg-black/30 backdrop-blur-xs px-2 sm:px-2.5 py-0.5 rounded-md mb-1.5 sm:mb-2 border border-amber-300/30">
                    {card1.badge}
                  </span>
                )}

                <h2 className="text-white text-[18px] xs:text-[22px] md:text-[28px] font-semibold leading-tight mb-1.5 sm:mb-2 whitespace-pre-line drop-shadow-xs">
                  {card1.title}
                </h2>

                {card1.subtitle && (
                  <p className="text-white/80 text-xs md:text-sm font-normal mb-3 sm:mb-5 line-clamp-2 max-w-70">
                    {card1.subtitle}
                  </p>
                )}

                {/* Navigates to Shop Category */}
                <Link
                  href={card1.link || `/shop/${card1.categorySlug}`}
                  className="inline-flex items-center text-white text-[13px] sm:text-[14px] font-medium group/link w-fit pb-1 border-b border-white hover:text-amber-200 hover:border-amber-200 transition-colors"
                >
                  <span>{card1.buttonText || 'Shop Now'}</span>
                  <ArrowRight className="ml-1.5 sm:ml-2 w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Bottom Right Category Card */}
            <div className="relative w-full h-48 xs:h-56 sm:h-64 lg:h-73.75 rounded-[12px] overflow-hidden group shadow-sm">
              <Image
                src={card2.image}
                alt={card2.title.replace('\n', ' ')}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 437px"
              />
              {/* Gradient Overlay */}
              <div
                className="absolute inset-0 z-10 pointer-events-none"
                style={gradientOverlay}
              />

              {/* Content */}
              <div className="absolute inset-0 z-20 flex flex-col justify-center px-5 sm:px-8 md:px-10">
                {config.enableBadges && card2.badge && (
                  <span className="w-fit text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-300 bg-black/30 backdrop-blur-xs px-2 sm:px-2.5 py-0.5 rounded-md mb-1.5 sm:mb-2 border border-amber-300/30">
                    {card2.badge}
                  </span>
                )}

                <h2 className="text-white text-[18px] xs:text-[22px] md:text-[28px] font-semibold leading-tight mb-1.5 sm:mb-2 whitespace-pre-line drop-shadow-xs">
                  {card2.title}
                </h2>

                {card2.subtitle && (
                  <p className="text-white/80 text-xs md:text-sm font-normal mb-3 sm:mb-5 line-clamp-2 max-w-70">
                    {card2.subtitle}
                  </p>
                )}

                {/* Navigates to Shop Category */}
                <Link
                  href={card2.link || `/shop/${card2.categorySlug}`}
                  className="inline-flex items-center text-white text-[13px] sm:text-[14px] font-medium group/link w-fit pb-1 border-b border-white hover:text-amber-200 hover:border-amber-200 transition-colors"
                >
                  <span>{card2.buttonText || 'Shop Now'}</span>
                  <ArrowRight className="ml-1.5 sm:ml-2 w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

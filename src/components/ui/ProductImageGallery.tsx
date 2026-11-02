'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { Play, ChevronLeft, ChevronRight, Film } from 'lucide-react';

interface Props {
  images: string[];
  video?: string;
  videoThumbnail?: string;
  alt: string;
}

type MediaItem =
  | { type: 'image'; url: string; thumbUrl: string }
  | { type: 'video'; videoUrl: string; thumbUrl: string };

export default function ProductImageGallery({
  images,
  video,
  videoThumbnail,
  alt,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Embla Carousel for thumbnail sliding
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'keepSnaps',
    dragFree: true,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // Construct structured media array
  const mediaItems: MediaItem[] = [];

  // Filter valid image URLs
  const cleanImages = (images || []).filter(
    img => img && typeof img === 'string' && img.trim().length > 0,
  );

  cleanImages.forEach(imgUrl => {
    mediaItems.push({
      type: 'image',
      url: imgUrl,
      thumbUrl: imgUrl,
    });
  });

  // If a real video is attached, add it to the media gallery
  const hasVideo = Boolean(video && video.trim().length > 0);
  if (hasVideo) {
    const poster =
      videoThumbnail ||
      cleanImages[0] ||
      '/images/home/new-arrival/new-arrival-1.png';

    mediaItems.push({
      type: 'video',
      videoUrl: video!,
      thumbUrl: poster,
    });
  }

  // Safety fallback if empty
  if (mediaItems.length === 0) {
    mediaItems.push({
      type: 'image',
      url: '/images/home/new-arrival/new-arrival-1.png',
      thumbUrl: '/images/home/new-arrival/new-arrival-1.png',
    });
  }

  const currentItem = mediaItems[activeIndex] || mediaItems[0];
  const isVideoSelected = currentItem.type === 'video';

  // Monitor scrollability for thumbnail navigation arrows
  const updateScrollButtons = useCallback((api: any) => {
    if (!api) return;
    setCanScrollPrev(api.canScrollPrev());
    setCanScrollNext(api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    updateScrollButtons(emblaApi);
    emblaApi.on('reInit', updateScrollButtons);
    emblaApi.on('select', updateScrollButtons);
    emblaApi.on('scroll', updateScrollButtons);
    return () => {
      emblaApi.off('reInit', updateScrollButtons);
      emblaApi.off('select', updateScrollButtons);
      emblaApi.off('scroll', updateScrollButtons);
    };
  }, [emblaApi, updateScrollButtons]);

  // Re-sync Embla when mediaItems count changes
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    updateScrollButtons(emblaApi);
  }, [emblaApi, mediaItems.length, updateScrollButtons]);

  // Keep thumbnail carousel centered / in view for active index
  useEffect(() => {
    if (!emblaApi) return;
    const inView = emblaApi.slidesInView();
    if (!inView.includes(activeIndex)) {
      emblaApi.scrollTo(activeIndex);
    }
  }, [activeIndex, emblaApi]);

  // Pointer distance tracking to distinguish genuine clicks from carousel drags
  const dragDistanceRef = useRef(0);
  const pointerStartRef = useRef({ x: 0, y: 0 });

  const handleThumbPointerDown = (e: React.PointerEvent) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    dragDistanceRef.current = 0;
  };

  const handleThumbPointerMove = (e: React.PointerEvent) => {
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    dragDistanceRef.current = Math.hypot(dx, dy);
  };

  const onThumbClick = useCallback(
    (index: number) => {
      // If the pointer dragged more than 8px, it was a drag gesture, not a click
      if (dragDistanceRef.current > 8) return;
      setActiveIndex(index);
      if (emblaApi) {
        const inView = emblaApi.slidesInView();
        if (!inView.includes(index)) {
          emblaApi.scrollTo(index);
        }
      }
    },
    [emblaApi],
  );

  // Mouse wheel horizontal sliding over thumbnails (throttled)
  useEffect(() => {
    const rootNode = emblaApi?.rootNode();
    if (!rootNode || !emblaApi) return;

    let isThrottled = false;
    let timer: NodeJS.Timeout | null = null;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return; // Native horizontal scroll
      }
      if (
        e.deltaY !== 0 &&
        (emblaApi.canScrollPrev() || emblaApi.canScrollNext())
      ) {
        e.preventDefault();
        if (isThrottled) return;
        isThrottled = true;

        if (e.deltaY > 0) {
          emblaApi.scrollNext();
        } else {
          emblaApi.scrollPrev();
        }

        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          isThrottled = false;
        }, 120);
      }
    };

    rootNode.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      rootNode.removeEventListener('wheel', onWheel);
      if (timer) clearTimeout(timer);
    };
  }, [emblaApi]);

  const scrollPrevThumb = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (emblaApi) emblaApi.scrollPrev();
    },
    [emblaApi],
  );

  const scrollNextThumb = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (emblaApi) emblaApi.scrollNext();
    },
    [emblaApi],
  );

  // Main Image Navigation
  const handlePrevMain = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex(prev => (prev === 0 ? mediaItems.length - 1 : prev - 1));
  };

  const handleNextMain = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex(prev => (prev === mediaItems.length - 1 ? 0 : prev + 1));
  };

  // Touch Swipe on Main Image
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setActiveIndex(prev => (prev === 0 ? mediaItems.length - 1 : prev - 1));
      } else {
        setActiveIndex(prev => (prev === mediaItems.length - 1 ? 0 : prev + 1));
      }
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-157.5 mx-auto lg:mx-0">
      {/* ── Main Preview Display ── */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group relative w-full h-[380px] xs:h-[440px] sm:h-165 md:h-176 rounded-[14px] overflow-hidden bg-muted/40 border border-border/50 shadow-sm flex items-center justify-center select-none"
      >
        {isVideoSelected ? (
          <div className="relative w-full h-full bg-black flex items-center justify-center">
            {currentItem.videoUrl.includes('youtube.com') ||
            currentItem.videoUrl.includes('youtu.be') ||
            currentItem.videoUrl.includes('vimeo.com') ? (
              <iframe
                src={
                  currentItem.videoUrl.includes('watch?v=')
                    ? currentItem.videoUrl.replace('watch?v=', 'embed/')
                    : currentItem.videoUrl.includes('youtu.be/')
                      ? currentItem.videoUrl.replace(
                          'youtu.be/',
                          'www.youtube.com/embed/',
                        )
                      : currentItem.videoUrl
                }
                title={`${alt} showcase video`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                key={currentItem.videoUrl}
                src={currentItem.videoUrl}
                poster={currentItem.thumbUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            )}
          </div>
        ) : (
          <Image
            src={currentItem.url}
            alt={alt}
            fill
            priority
            draggable={false}
            className="object-cover transition-all duration-300 pointer-events-none select-none"
            sizes="(max-width: 1024px) 100vw, 630px"
          />
        )}

        {/* Counter & Video Tag Badge */}
        <div className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3 z-10 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-mono tracking-wider shadow-xs">
            {isVideoSelected ? (
              <span className="flex items-center gap-1 font-semibold text-primary">
                <Film size={12} /> VIDEO
              </span>
            ) : (
              `${activeIndex + 1} / ${mediaItems.length}`
            )}
          </span>
        </div>

        {/* Main Image Next/Prev Overlays */}
        {mediaItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevMain}
              className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-background/85 hover:bg-background backdrop-blur-md border border-border/80 shadow-md flex items-center justify-center text-foreground opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 cursor-pointer z-10 hover:scale-105"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={handleNextMain}
              className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-background/85 hover:bg-background backdrop-blur-md border border-border/80 shadow-md flex items-center justify-center text-foreground opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 cursor-pointer z-10 hover:scale-105"
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>

      {/* ── Thumbnails Carousel (Fluid, Bounded, Touch/Drag Sliding) ── */}
      {mediaItems.length > 1 && (
        <div className="relative w-full max-w-full group/thumbs">
          {/* Scroll Left Button & Subtle Fade Overlay */}
          <div
            className={`absolute left-0 top-0 bottom-0 z-20 flex items-center pl-1 pr-4 bg-linear-to-r from-background via-background/70 to-transparent transition-opacity duration-200 pointer-events-none ${
              canScrollPrev ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <button
              type="button"
              onClick={scrollPrevThumb}
              disabled={!canScrollPrev}
              className="w-8 h-8 rounded-full bg-background/95 hover:bg-background backdrop-blur-md shadow-md border border-border flex items-center justify-center text-foreground transition-all cursor-pointer hover:scale-105 active:scale-95 pointer-events-auto disabled:pointer-events-none"
              aria-label="Scroll thumbnails left"
            >
              <ChevronLeft size={18} />
            </button>
          </div>

          {/* Embla Viewport */}
          <div
            className="overflow-hidden w-full py-1.5 rounded-[10px] px-1.5"
            ref={emblaRef}
          >
            {/* Embla Track */}
            <div className="flex gap-2 sm:gap-3 touch-pan-y select-none">
              {mediaItems.map((item, index) => {
                const isActive = index === activeIndex;
                const isVideoItem = item.type === 'video';

                return (
                  <button
                    key={index}
                    type="button"
                    onPointerDown={handleThumbPointerDown}
                    onPointerMove={handleThumbPointerMove}
                    onClick={() => onThumbClick(index)}
                    className={`relative flex-none min-w-0 w-16 h-20 xs:w-19 xs:h-24 sm:w-24.5 sm:h-31.25 md:w-27 md:h-34.5 rounded-[10px] overflow-hidden transition-all cursor-pointer select-none ${
                      isActive
                        ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background opacity-100 shadow-sm scale-[1.02]'
                        : 'opacity-65 hover:opacity-100 hover:ring-1 hover:ring-foreground/40 border border-border/60'
                    }`}
                    aria-label={
                      isVideoItem
                        ? 'View product video'
                        : `View image ${index + 1}`
                    }
                  >
                    <Image
                      src={item.thumbUrl}
                      alt={isVideoItem ? `${alt} video` : `${alt} ${index + 1}`}
                      fill
                      draggable={false}
                      className="object-cover pointer-events-none select-none"
                      sizes="120px"
                    />

                    {/* Video icon overlay badge */}
                    {isVideoItem && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px]">
                        <div className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow-md">
                          <Play
                            size={14}
                            className="text-foreground ml-0.5 fill-foreground"
                          />
                        </div>
                        <span className="text-[9px] font-mono font-bold text-white mt-1 uppercase tracking-wider bg-black/50 px-1.5 py-0.5 rounded">
                          Video
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scroll Right Button & Subtle Fade Overlay */}
          <div
            className={`absolute right-0 top-0 bottom-0 z-20 flex items-center pr-1 pl-4 bg-linear-to-l from-background via-background/70 to-transparent transition-opacity duration-200 pointer-events-none ${
              canScrollNext ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <button
              type="button"
              onClick={scrollNextThumb}
              disabled={!canScrollNext}
              className="w-8 h-8 rounded-full bg-background/95 hover:bg-background backdrop-blur-md shadow-md border border-border flex items-center justify-center text-foreground transition-all cursor-pointer hover:scale-105 active:scale-95 pointer-events-auto disabled:pointer-events-none"
              aria-label="Scroll thumbnails right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

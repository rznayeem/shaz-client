'use client';

import { useEffect, useState, useCallback } from 'react';
import { ChevronRight, List } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BlogHeading {
  id: string;
  text: string;
}

interface BlogTableOfContentsProps {
  headings: BlogHeading[];
  keywords: string[];
}

export default function BlogTableOfContents({
  headings,
  keywords,
}: BlogTableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | null>(
    headings[0]?.id ?? null,
  );

  const scrollToHeading = useCallback((id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    const offset = 110;
    const top =
      element.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
    setActiveId(id);
  }, []);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map(h => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-100px 0px -60% 0px',
        threshold: 0,
      },
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0 && keywords.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-5 text-sm shadow-xs"
    >
      {headings.length > 0 && (
        <>
          <div className="mb-4 flex items-center gap-2.5 text-foreground">
            <List className="h-4 w-4 text-muted-foreground" />
            <span className="font-semibold tracking-tight">On this page</span>
          </div>
          <ul className="space-y-1">
            {headings.map(heading => (
              <li key={heading.id}>
                <button
                  onClick={() => scrollToHeading(heading.id)}
                  className={cn(
                    'group flex w-full items-center rounded-lg py-1.5 pl-3 pr-2 text-left text-xs sm:text-sm transition-all',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    activeId === heading.id
                      ? 'text-foreground font-medium bg-muted/80'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/40',
                  )}
                  aria-current={activeId === heading.id ? 'true' : undefined}
                >
                  <ChevronRight
                    className={cn(
                      'mr-2 h-3.5 w-3.5 shrink-0 transition-transform duration-200',
                      activeId === heading.id && 'rotate-90 text-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span className="line-clamp-2">{heading.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {keywords && keywords.length > 0 && (
        <div
          className={cn(
            'flex flex-wrap gap-1.5',
            headings.length > 0 && 'mt-5 pt-4 border-t border-border/60',
          )}
          role="list"
          aria-label="Keywords"
        >
          {keywords.map(tag => (
            <span
              key={tag}
              className="inline-flex items-center rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground"
              role="listitem"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </nav>
  );
}

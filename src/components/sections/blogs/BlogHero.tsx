import Container from '@/components/global/Container';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BlogHeroProps {
  breadcrumb?: string;
  title?: string;
  description?: string;
  maxWidth?: string;
}

export default function BlogHero({
  breadcrumb = 'HOME / BLOGS',
  title = 'The SHAZ Journal',
  description = 'Curated perspectives on Kashmiri craftsmanship, shawl styling guides, winter heritage, and luxury textile traditions.',
  maxWidth = 'max-w-2xl',
}: BlogHeroProps) {
  const breadcrumbItems = breadcrumb.split('/').map(item => item.trim());

  return (
    <section className="relative w-full border-b border-border/40 bg-linear-to-b from-muted/30 via-background to-background pb-12 pt-37 md:pb-16 overflow-hidden">
      {/* Subtle decorative background gradient / glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-3/4 max-w-4xl h-72 bg-linear-to-br from-primary/5 via-accent/10 to-transparent blur-3xl rounded-full"
        aria-hidden="true"
      />

      <Container className="relative z-10">
        <div className="flex flex-col items-center text-center">
          {/* Breadcrumb pill */}
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/80 backdrop-blur-md px-4 py-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase shadow-xs mb-5"
          >
            {breadcrumbItems.map((item, idx) => (
              <span key={idx} className="flex items-center gap-2">
                {idx > 0 && <span className="text-muted-foreground/50">/</span>}
                {idx === 0 ? (
                  <Link
                    href="/"
                    className="hover:text-foreground transition-colors"
                  >
                    {item}
                  </Link>
                ) : idx === 1 && breadcrumbItems.length > 2 ? (
                  <Link
                    href="/blogs"
                    className="hover:text-foreground transition-colors"
                  >
                    {item}
                  </Link>
                ) : (
                  <span
                    className={
                      idx === breadcrumbItems.length - 1
                        ? 'text-foreground'
                        : 'hover:text-foreground transition-colors'
                    }
                  >
                    {item}
                  </span>
                )}
              </span>
            ))}
          </nav>

          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.15] max-w-3xl">
            {title}
          </h1>

          {/* Subtitle */}
          <p
            className={cn(
              'mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed',
              maxWidth,
            )}
          >
            {description}
          </p>
        </div>
      </Container>
    </section>
  );
}

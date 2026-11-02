import Image from 'next/image';
import Link from 'next/link';
import Container from '@/components/global/Container';
import { slugify } from '@/lib/slugify';
import '@/styles/blog-content.css';
import type { BlogType } from '@/types/BlogTypes';
import BlogTableOfContents, { type BlogHeading } from './BlogTableOfContents';

interface BlogDetailContentProps {
  blog: BlogType;
}

function stripHtml(value: string) {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function prepareBlogContent(html: string) {
  const headings: BlogHeading[] = [];
  const usedIds = new Set<string>();

  // Extract both h2 and h3 headings for rich TOC navigation
  const content = (html || '').replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level: string, attributes: string, innerHtml: string) => {
      const text = stripHtml(innerHtml);
      if (!text) return match;

      const baseId = slugify(text) || `section-${headings.length + 1}`;
      let id = baseId;
      let count = 2;

      while (usedIds.has(id)) {
        id = `${baseId}-${count}`;
        count += 1;
      }

      usedIds.add(id);
      headings.push({ id, text });

      const nextAttributes = /\sid=/.test(attributes)
        ? attributes.replace(/\sid=(["']).*?\1/i, ` id="${id}"`)
        : `${attributes} id="${id}"`;

      return `<h${level}${nextAttributes}>${innerHtml}</h${level}>`;
    },
  );

  return { content, headings };
}

export default function BlogDetailContent({ blog }: BlogDetailContentProps) {
  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const { content, headings } = prepareBlogContent(blog.blog_data);

  return (
    <article className="pb-24">
      {/* Header section */}
      <section className="relative w-full border-b border-border/40 bg-linear-to-b from-muted/30 via-background to-background pb-12 pt-37 md:pb-16 overflow-hidden">
        <Container>
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/80 backdrop-blur-md px-4 py-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase shadow-xs mb-6"
            >
              <Link
                href="/"
                className="hover:text-foreground transition-colors"
              >
                HOME
              </Link>
              <span className="text-muted-foreground/50">/</span>
              <Link
                href="/blogs"
                className="hover:text-foreground transition-colors"
              >
                BLOGS
              </Link>
              <span className="text-muted-foreground/50">/</span>
              <Link
                href={`/blogs/${slugify(blog.category)}`}
                className="text-foreground hover:underline transition-colors"
              >
                {blog.category}
              </Link>
            </nav>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.2]">
              {blog.title}
            </h1>

            {/* Meta tags */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-medium text-muted-foreground">
              <span className="rounded-full bg-foreground text-background px-3 py-1 text-xs font-semibold">
                {blog.category}
              </span>
              <span>•</span>
              <time dateTime={blog.createdAt}>{formattedDate}</time>
              <span>•</span>
              <span>{blog.read_time || '4'} min read</span>
            </div>
          </div>
        </Container>
      </section>

      {/* Main Content Area */}
      <Container className="pt-10">
        {/* Banner Cover Image */}
        {blog.thumbnail_url && (
          <div className="relative aspect-21/9 w-full rounded-[24px] md:rounded-[32px] overflow-hidden mb-12 md:mb-16 shadow-xl border border-border/40">
            <Image
              src={blog.thumbnail_url}
              alt={blog.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        )}

        {/* Content & Sticky Table of Contents */}
        <div className="flex flex-col lg:flex-row gap-12 relative">
          {/* Table of Contents Sidebar */}
          <aside className="lg:w-1/3 xl:w-1/4 lg:sticky lg:top-28 h-fit order-2 lg:order-1">
            <BlogTableOfContents
              headings={headings}
              keywords={blog.keywords ?? []}
            />
          </aside>

          {/* Rendered Article Content */}
          <main className="lg:w-2/3 xl:w-3/4 order-1 lg:order-2">
            <div
              className="blog-content max-w-none"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </main>
        </div>
      </Container>
    </article>
  );
}

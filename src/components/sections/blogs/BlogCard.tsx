import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { slugify } from '@/lib/slugify';
import type { BlogListItem } from '@/types/BlogTypes';

interface BlogCardProps {
  blog: BlogListItem;
  index: number;
}

export default function BlogCard({ blog, index }: BlogCardProps) {
  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const detailUrl = `/blog-details/${slugify(blog.customURL || blog._id)}`;

  return (
    <article className="group relative flex flex-col gap-4">
      {/* Thumbnail Banner */}
      <Link
        href={detailUrl}
        className="block overflow-hidden rounded-[20px] bg-muted/40 border border-border/40 transition-all duration-300 group-hover:shadow-lg"
      >
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          {blog.thumbnail_url ? (
            <Image
              src={blog.thumbnail_url}
              alt={blog.title}
              fill
              priority={index < 3}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 will-change-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground text-sm">
              SHAZ Editorial
            </div>
          )}

          {/* Category Badge overlay */}
          <div className="absolute top-3.5 left-3.5 z-10">
            <span className="px-3.5 py-1 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md text-foreground text-xs font-semibold tracking-wide shadow-xs">
              {blog.category}
            </span>
          </div>
        </div>
      </Link>

      {/* Meta & Title */}
      <div className="flex flex-col gap-2.5 px-0.5">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <span>{formattedDate}</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
          <span>{blog.read_time || '3'} min read</span>
        </div>

        <Link
          href={detailUrl}
          className="group/title flex items-start justify-between gap-3"
        >
          <h2 className="text-lg md:text-xl font-semibold leading-snug text-foreground group-hover/title:text-primary transition-colors line-clamp-2">
            {blog.title}
          </h2>
          <span className="shrink-0 mt-0.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-primary">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </article>
  );
}

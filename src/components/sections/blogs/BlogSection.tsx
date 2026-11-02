import BlogCard from '@/components/sections/blogs/BlogCard';
import { getBlogCategoriesAction } from '@/actions/blogActions';
import type { BlogListItem } from '@/types/BlogTypes';
import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import Container from '@/components/global/Container';
import BlogFilters from './BlogFilters';

interface BlogSectionProps {
  blogs: BlogListItem[];
}

export default async function BlogSection({ blogs }: BlogSectionProps) {
  const categories = await getBlogCategoriesAction();

  return (
    <section className="py-12 md:py-16 bg-background min-h-[60vh]">
      <Container>
        {/* Category Filters Bar */}
        <div className="mb-10 md:mb-14">
          <BlogFilters categories={categories} />
        </div>

        {/* Blog Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {blogs.length > 0 ? (
            blogs.map((blog: BlogListItem, index: number) => (
              <BlogCard key={blog._id} blog={blog} index={index} />
            ))
          ) : (
            <div className="col-span-full py-24 px-4 flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-border/80 bg-muted/20">
              <div className="bg-muted/60 p-4 rounded-full mb-4">
                <SearchX className="size-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl md:text-2xl font-semibold mb-2 text-foreground">
                No articles found
              </h3>
              <p className="text-muted-foreground max-w-sm mx-auto mb-6 text-sm">
                We haven&apos;t added any articles to this category yet. Please
                check back soon or explore all stories.
              </p>
              <Link
                href="/blogs"
                className={buttonVariants({
                  variant: 'outline',
                  className: 'rounded-full px-6',
                })}
              >
                View all articles
              </Link>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

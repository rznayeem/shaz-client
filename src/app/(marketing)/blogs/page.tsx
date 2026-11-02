import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getBlogsAction } from '@/actions/blogActions';
import BlogHero from '@/components/sections/blogs/BlogHero';
import BlogSection from '@/components/sections/blogs/BlogSection';

export const metadata: Metadata = {
  title: 'The SHAZ Journal | Kashmiri Craftsmanship, Styling Guides & Heritage',
  description:
    'Explore the latest stories on Kashmiri shawl styling, seasonal collections, artisan craftsmanship, and heritage luxury from SHAZ.',
};

export const revalidate = 3600; // 1 hour ISR

export default async function BlogsPage() {
  const blogs = await getBlogsAction('all');

  return (
    <div className="bg-background min-h-screen">
      <BlogHero />
      <Suspense
        fallback={
          <div className="py-24 text-center text-muted-foreground">
            <div className="inline-block animate-pulse font-medium text-lg">
              Loading articles...
            </div>
          </div>
        }
      >
        <BlogSection blogs={blogs} />
      </Suspense>
    </div>
  );
}

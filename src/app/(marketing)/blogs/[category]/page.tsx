import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  getBlogCategoriesAction,
  getBlogsAction,
  getCategoryBySlugAction,
} from '@/actions/blogActions';
import BlogHero from '@/components/sections/blogs/BlogHero';
import BlogSection from '@/components/sections/blogs/BlogSection';
import { slugify } from '@/lib/slugify';

type Params = Promise<{ category: string }>;

interface CategoryPageProps {
  params: Params;
}

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getBlogCategoriesAction();
  return categories.map(category => ({
    category: slugify(category),
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = await getCategoryBySlugAction(categorySlug);

  if (!category) {
    return {
      title: 'Category Not Found | SHAZ Journal',
    };
  }

  return {
    title: `${category} Articles | The SHAZ Journal`,
    description: `Explore our latest ${category.toLowerCase()} stories, style notes, and design guides from SHAZ.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: categorySlug } = await params;
  const category = await getCategoryBySlugAction(categorySlug);

  if (!category) {
    notFound();
  }

  const blogs = await getBlogsAction(category);

  return (
    <div className="bg-background min-h-screen">
      <BlogHero
        breadcrumb={`HOME / BLOGS / ${category.toUpperCase()}`}
        title={`${category} Stories`}
        description={`Explore our curated collection of ${category.toLowerCase()} articles, styling guides, and brand updates.`}
      />

      <Suspense
        fallback={
          <div className="py-24 text-center text-muted-foreground">
            <div className="inline-block animate-pulse font-medium text-lg">
              Loading {category} articles...
            </div>
          </div>
        }
      >
        <BlogSection blogs={blogs} />
      </Suspense>
    </div>
  );
}

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBlogBySlugAction, getBlogsAction } from '@/actions/blogActions';
import BlogDetailContent from '@/components/sections/blogs/BlogDetailContent';
import { slugify } from '@/lib/slugify';

type Params = Promise<{ slug: string }>;

interface BlogDetailsPageProps {
  params: Params;
}

export const revalidate = 3600;

export async function generateStaticParams() {
  const blogs = await getBlogsAction('all');
  return blogs.map(blog => ({
    slug: slugify(blog.customURL || blog._id),
  }));
}

export async function generateMetadata({
  params,
}: BlogDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlugAction(slug);

  if (!blog) {
    return {
      title: 'Article Not Found | The SHAZ Journal',
    };
  }

  const description =
    blog.meta_description ||
    `Read ${blog.title} on The SHAZ Journal. Explore fashion insights, craft, and seasonal styles.`;

  const ogImages = blog.thumbnail_url ? [blog.thumbnail_url] : [];

  return {
    title: blog.meta_title || `${blog.title} | SHAZ Journal`,
    description,
    openGraph: {
      title: blog.title,
      description,
      images: ogImages,
      type: 'article',
      publishedTime: blog.createdAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: blog.title,
      description,
      images: ogImages,
    },
  };
}

export default function BlogDetailsPage({ params }: BlogDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
            <p className="animate-pulse text-sm font-medium text-muted-foreground">
              Loading article...
            </p>
          </div>
        </div>
      }
    >
      <BlogContent params={params} />
    </Suspense>
  );
}

async function BlogContent({ params }: BlogDetailsPageProps) {
  const { slug } = await params;
  const blog = await getBlogBySlugAction(slug);

  if (!blog) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <BlogDetailContent blog={blog} />
    </div>
  );
}

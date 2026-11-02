import { redirect } from 'next/navigation';

export default async function SingleBlogRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/blog-details/${slug}`);
}

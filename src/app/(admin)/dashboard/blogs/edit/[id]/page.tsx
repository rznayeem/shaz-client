import { notFound } from 'next/navigation';
import { BlogForm } from '@/components/dashboard/blogs/blog-form';
import { getBlogByIdAction } from '@/actions/blogActions';

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const { success, data } = await getBlogByIdAction(id);

  if (!success || !data) {
    notFound();
  }

  // Ensure `_id` is passed correctly since MongoDB uses `_id`
  const blogData = {
    ...data,
    _id: data._id || data.id || id,
  };

  return <BlogForm mode="edit" blog={blogData} />;
}

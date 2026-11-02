import Link from 'next/link';
import { Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import {
  BlogsTable,
  type BlogListItem,
} from '@/components/dashboard/blogs/blogs-table';

import { getAllBlogsForAdmin } from '@/actions/blogActions';

export default async function AllBlogsPage() {
  const blogs = await getAllBlogsForAdmin();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Blogs</h1>
          <p className="text-muted-foreground text-sm">
            Manage your blog posts. {blogs.length} total blogs.
          </p>
        </div>
        <Link
          href="/dashboard/blogs/new"
          className={buttonVariants()}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Blog
        </Link>
      </div>

      <BlogsTable blogs={blogs} />
    </div>
  );
}

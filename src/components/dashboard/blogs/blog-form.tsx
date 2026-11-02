'use client';

import { createBlogAction, updateBlogAction } from '@/actions/blogActions';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ImageUpload } from '@/components/dashboard/image-upload';
import { TagInput } from '@/components/dashboard/tag-input';
import { RichTextEditor } from '@/components/dashboard/rich-text-editor';
import { slugify } from '@/lib/slugify';

// Blog categories for SHAZ brand
const BLOG_CATEGORIES = [
  'Kashmiri Craftsmanship',
  'Shawl Styling Guide',
  'Winter Collection',
  'Wedding & Heritage',
  'Fabric Care',
  'Behind the Loom',
  'Fashion',
  'Seasonal Trends',
];

export interface BlogFormData {
  title: string;
  meta_title?: string;
  meta_description?: string;
  customURL: string;
  category: string;
  read_time: string;
  keywords: string[];
  thumbnail_url: string | null;
  blog_data: string;
}

interface BlogFormProps {
  blog?: BlogFormData & { _id?: string };
  mode: 'create' | 'edit';
}

export function BlogForm({ blog, mode }: BlogFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [title, setTitle] = useState(blog?.title || '');
  const [metaTitle, setMetaTitle] = useState(blog?.meta_title || '');
  const [metaDescription, setMetaDescription] = useState(
    blog?.meta_description || '',
  );
  const [customURL, setCustomURL] = useState(blog?.customURL || '');
  const [category, setCategory] = useState(blog?.category || '');
  const [readTime, setReadTime] = useState(blog?.read_time || '');
  const [keywords, setKeywords] = useState<string[]>(blog?.keywords || []);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(
    blog?.thumbnail_url || null,
  );
  const [blogData, setBlogData] = useState(blog?.blog_data || '');

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (mode === 'create' && (!customURL || customURL === slugify(title))) {
      setCustomURL(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!thumbnailUrl) {
      toast.error('Please upload a thumbnail image.');
      return;
    }
    if (!title.trim()) {
      toast.error('Please enter a blog title.');
      return;
    }
    if (!blogData.trim()) {
      toast.error('Please write blog content.');
      return;
    }
    if (!category.trim()) {
      toast.error('Please select a category.');
      return;
    }
    if (!customURL.trim()) {
      toast.error('Please enter a custom URL.');
      return;
    }
    if (keywords.length === 0) {
      toast.error('Please add at least one keyword.');
      return;
    }

    setIsLoading(true);
    try {
      const data = {
        title,
        category,
        blog_data: blogData,
        read_time: readTime,
        thumbnail_url: thumbnailUrl,
        keywords,
        meta_description: metaDescription,
        meta_title: metaTitle,
        customURL,
      };

      let res;
      if (mode === 'create') {
        res = await createBlogAction(data);
      } else {
        res = await updateBlogAction(blog?._id as string, data);
      }

      if (res.success) {
        toast.success(res.message);
        router.push('/dashboard/blogs');
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error(`Failed to ${mode} blog.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/blogs"
          className={buttonVariants({ variant: 'ghost', size: 'icon' })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'create' ? 'Create Blog' : 'Edit Blog'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === 'create'
              ? 'Write and publish a new blog post.'
              : 'Update your blog post.'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Blog Content</CardTitle>
              <CardDescription>
                Write your blog title and content.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={e => handleTitleChange(e.target.value)}
                  placeholder="Enter blog title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Blog Content</Label>
                <RichTextEditor
                  value={blogData}
                  onChange={setBlogData}
                  placeholder="Write your blog content here..."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Thumbnail</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUpload
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
                folder="shaz_blog_thumbnails"
                label="Upload thumbnail"
              />
            </CardContent>
          </Card>

          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={category}
                  onValueChange={val => {
                    if (val) setCategory(val);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOG_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="readTime">Read Time (minutes)</Label>
                <Input
                  id="readTime"
                  type="number"
                  value={readTime}
                  onChange={e => setReadTime(e.target.value)}
                  placeholder="5"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customURL">Custom URL</Label>
                <Input
                  id="customURL"
                  value={customURL}
                  onChange={e => setCustomURL(e.target.value)}
                  placeholder="my-blog-post-url"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Keywords</Label>
                <TagInput
                  value={keywords}
                  onChange={setKeywords}
                  placeholder="Add keywords..."
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">SEO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="metaTitle">Meta Title</Label>
                <Input
                  id="metaTitle"
                  value={metaTitle}
                  onChange={e => setMetaTitle(e.target.value)}
                  placeholder="SEO title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Textarea
                  id="metaDescription"
                  value={metaDescription}
                  onChange={e => setMetaDescription(e.target.value)}
                  placeholder="SEO description"
                  className="min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {mode === 'create' ? 'Publishing...' : 'Updating...'}
              </>
            ) : mode === 'create' ? (
              'Publish Blog'
            ) : (
              'Update Blog'
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

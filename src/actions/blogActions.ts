'use server';

import { revalidatePath, revalidateTag, updateTag } from 'next/cache';
import { getAuthHeaders } from '@/lib/api-auth-headers';
import { slugify } from '@/lib/slugify';
import type { BlogListItem, BlogType, CreateBlogInput } from '@/types/BlogTypes';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_URL = getApiBaseUrl();

function triggerRevalidation(customURL?: string, id?: string) {
  try {
    updateTag('blogs');
    updateTag('blog-categories');
    if (customURL) updateTag(`blog-${customURL}`);
  } catch {
    try {
      revalidateTag('blogs', { expire: 0 });
      revalidateTag('blog-categories', { expire: 0 });
      if (customURL) revalidateTag(`blog-${customURL}`, { expire: 0 });
    } catch {
      // Ignore if outside request context
    }
  }

  revalidatePath('/dashboard/blogs');
  revalidatePath('/blogs');
  revalidatePath('/blog');
  if (customURL) {
    revalidatePath(`/blog-details/${customURL}`);
    revalidatePath(`/blogs/${customURL}`);
  }
  if (id) {
    revalidatePath(`/dashboard/blogs/edit/${id}`);
  }
}

/**
 * Fetch public storefront blogs with optional category and search filters.
 * High-performance ISR cached with Next.js Data Cache tags.
 */
export async function getBlogsAction(
  category: string = 'all',
  search: string = '',
): Promise<BlogListItem[]> {
  try {
    const params = new URLSearchParams();
    params.append('isActive', 'true');
    if (category && category !== 'all') {
      params.append('category', category);
    }
    const normalizedSearch = search.trim();
    if (normalizedSearch) {
      params.append('search', normalizedSearch);
    }

    const qs = params.toString() ? `?${params.toString()}` : '';
    const isSearch = Boolean(normalizedSearch);

    const res = await fetch(`${API_URL}/blogs${qs}`, {
      ...(isSearch
        ? { cache: 'no-store' }
        : {
            next: {
              tags: ['blogs'],
              revalidate: 3600, // 1 hour ISR
            },
          }),
    });

    if (!res.ok) {
      return [];
    }

    const result = await res.json();
    return result.data || [];
  } catch (error) {
    console.error('Error in getBlogsAction:', error);
    return [];
  }
}

/**
 * Fetch distinct blog categories for filters and navigation.
 */
export async function getBlogCategoriesAction(): Promise<string[]> {
  try {
    const res = await fetch(`${API_URL}/blogs/categories`, {
      next: {
        tags: ['blog-categories', 'blogs'],
        revalidate: 86400, // 24 hours
      },
    });

    if (!res.ok) {
      // Fallback: extract distinct categories from blogs endpoint
      const allRes = await fetch(`${API_URL}/blogs?isActive=true`, {
        next: { tags: ['blogs'], revalidate: 3600 },
      });
      if (allRes.ok) {
        const json = await allRes.json();
        const cats = Array.from(
          new Set(
            (json.data || []).map((b: any) => b.category).filter(Boolean),
          ),
        ) as string[];
        return cats;
      }
      return [];
    }

    const result = await res.json();
    return result.data || [];
  } catch (error) {
    console.error('Error in getBlogCategoriesAction:', error);
    return [];
  }
}

/**
 * Match category title by slug (e.g. 'fashion' -> 'Fashion').
 */
export async function getCategoryBySlugAction(
  categorySlug: string,
): Promise<string | null> {
  const categories = await getBlogCategoriesAction();
  return (
    categories.find(category => slugify(category) === categorySlug) ?? null
  );
}

/**
 * Fetch single blog post by slug / customURL for public blog details page.
 */
export async function getBlogBySlugAction(
  slug: string,
): Promise<BlogType | null> {
  try {
    const decodedSlug = decodeURIComponent(slug).trim();
    const res = await fetch(
      `${API_URL}/blogs/url/${encodeURIComponent(decodedSlug)}`,
      {
        next: {
          tags: [`blog-${decodedSlug}`, 'blogs'],
          revalidate: 3600,
        },
      },
    );

    if (!res.ok) {
      // Try fallback: find from list by matching slug
      const allRes = await fetch(`${API_URL}/blogs?isActive=true`, {
        next: { tags: ['blogs'], revalidate: 3600 },
      });
      if (allRes.ok) {
        const json = await allRes.json();
        const matched = (json.data || []).find(
          (b: any) =>
            slugify(b.customURL || '') === slugify(decodedSlug) ||
            b.customURL === decodedSlug,
        );
        if (matched?._id) {
          const singleRes = await fetch(`${API_URL}/blogs/${matched._id}`, {
            cache: 'no-store',
          });
          if (singleRes.ok) {
            const singleJson = await singleRes.json();
            return singleJson.data;
          }
        }
      }
      return null;
    }

    const result = await res.json();
    return result.data || null;
  } catch (error) {
    console.error('Error in getBlogBySlugAction:', error);
    return null;
  }
}

/**
 * Fetch all blogs for admin dashboard (includes inactive/drafts).
 */
export async function getAllBlogsForAdmin(): Promise<BlogListItem[]> {
  try {
    const res = await fetch(`${API_URL}/blogs`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      return [];
    }

    const result = await res.json();
    return result.data || [];
  } catch (error) {
    console.error('Error in getAllBlogsForAdmin:', error);
    return [];
  }
}

/**
 * Fetch single blog by ID for dashboard edit form.
 */
export async function getBlogByIdAction(id: string): Promise<{
  success: boolean;
  message?: string;
  data: BlogType | null;
}> {
  try {
    const res = await fetch(`${API_URL}/blogs/${id}`, {
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to fetch blog',
        data: null,
      };
    }

    return { success: true, data: result.data };
  } catch (error: any) {
    console.error('Error fetching blog:', error);
    return {
      success: false,
      message: error.message || 'Failed to fetch blog',
      data: null,
    };
  }
}

/**
 * Create a new blog post.
 */
export async function createBlogAction(
  data: CreateBlogInput,
): Promise<{ success: boolean; message: string; blog?: any }> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/blogs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to create blog',
      };
    }

    triggerRevalidation(data.customURL);

    return {
      success: true,
      message: 'Blog published successfully!',
      blog: result.data,
    };
  } catch (error: any) {
    console.error('Error creating blog:', error);
    return {
      success: false,
      message: error.message || 'Failed to create blog',
    };
  }
}

/**
 * Update an existing blog post.
 */
export async function updateBlogAction(
  id: string,
  data: Partial<CreateBlogInput>,
): Promise<{ success: boolean; message: string; blog?: any }> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/blogs/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to update blog',
      };
    }

    triggerRevalidation(data.customURL, id);

    return {
      success: true,
      message: 'Blog updated successfully!',
      blog: result.data,
    };
  } catch (error: any) {
    console.error('Error updating blog:', error);
    return {
      success: false,
      message: error.message || 'Failed to update blog',
    };
  }
}

/**
 * Delete a blog post.
 */
export async function deleteBlogAction(
  id: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/blogs/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to delete blog',
      };
    }

    triggerRevalidation();

    return { success: true, message: 'Blog deleted successfully!' };
  } catch (error: any) {
    console.error('Error deleting blog:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete blog',
    };
  }
}

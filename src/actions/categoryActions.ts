'use server';

import { revalidatePath, revalidateTag, updateTag } from 'next/cache';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_URL = getApiBaseUrl();

export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  parentCategory: string;
  image?: string;
  link?: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GroupedCategory {
  id: string;
  name: string;
  image: string;
  link: string;
  sortOrder?: number;
}

export interface GroupedCategoriesResponse {
  tabs: string[];
  categories: Record<string, GroupedCategory[]>;
}

// Fallback demo categories for SHAZ Kashmiri Shawl & Kids collection
const DEMO_FALLBACK: GroupedCategoriesResponse = {
  tabs: ['Men', 'Women', 'Kids Collection'],
  categories: {
    Men: [
      {
        id: '1',
        name: 'Kashmiri Shawl',
        image: '/images/products/shawl-draped-1.jpg',
        link: '/shop/mens/kashmiri-shawl',
      },
      {
        id: '2',
        name: 'Paisley Border Shawl',
        image: '/images/products/shawl-folded-2.jpg',
        link: '/shop/mens/paisley-shawl',
      },
      {
        id: '3',
        name: 'Kani Weave Shawl',
        image: '/images/products/shawl-draped-1.jpg',
        link: '/shop/mens/kani-shawl',
      },
      {
        id: '4',
        name: 'Pashmina Touch Shawl',
        image: '/images/products/shawl-folded-2.jpg',
        link: '/shop/mens/pashmina-shawl',
      },
    ],
    Women: [
      {
        id: '5',
        name: 'Kashmiri Heritage Wrap',
        image: '/images/products/shawl-folded-2.jpg',
        link: '/shop/womens/kashmiri-shawl',
      },
      {
        id: '6',
        name: 'Artisanal Paisley Stole',
        image: '/images/products/shawl-draped-1.jpg',
        link: '/shop/womens/paisley-shawl',
      },
    ],
    'Kids Collection': [
      {
        id: '7',
        name: 'Kids Winter Fleece 2pc Set',
        image: '/images/products/kids/hello-kitty-lavender.jpg',
        link: '/product/kids-hello-kitty-winter-fleece-set',
      },
      {
        id: '8',
        name: 'Kids Ruffle & Bow Denim Set',
        image: '/images/products/kids/ruffle-denim-peach.jpg',
        link: '/product/kids-ruffle-lace-bow-denim-set',
      },
    ],
  },
};

/**
 * Fetch all categories with optional search and filters
 * Cached with Next.js Data Cache tags for instant static feel on storefront.
 */
export async function getCategoriesAction(query?: {
  parentCategory?: string;
  isActive?: string | boolean;
  searchTerm?: string;
  sort?: string;
}) {
  try {
    const params = new URLSearchParams();
    if (query?.parentCategory) params.append('parentCategory', query.parentCategory);
    if (query?.isActive !== undefined) params.append('isActive', String(query.isActive));
    if (query?.searchTerm) params.append('searchTerm', query.searchTerm);
    if (query?.sort) params.append('sort', query.sort);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const isSearch = Boolean(query?.searchTerm);

    // On-demand search from dashboard is dynamic, storefront category listing is cached
    const fetchOptions: RequestInit = isSearch
      ? { cache: 'no-store' }
      : {
          next: {
            tags: ['categories'],
            revalidate: 86400, // 24 hours ISR cache
          },
        };

    const res = await fetch(`${API_URL}/categories${qs}`, fetchOptions);

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch categories', data: [] };
    }

    return { success: true, data: result.data || [] };
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return { success: false, message: error.message || 'Failed to fetch categories', data: [] };
  }
}

/**
 * Fetch categories grouped for the homepage "Shop By Category" component
 * Cached with Next.js Data Cache tags for instant static loading.
 */
export async function getGroupedCategoriesAction(): Promise<GroupedCategoriesResponse> {
  try {
    const res = await fetch(`${API_URL}/categories/grouped`, {
      next: {
        tags: ['categories-grouped', 'categories'],
        revalidate: 86400,
      },
    });

    if (!res.ok) {
      return DEMO_FALLBACK;
    }

    const result = await res.json();
    if (
      result.success &&
      result.data &&
      Array.isArray(result.data.tabs) &&
      result.data.tabs.length > 0
    ) {
      return result.data;
    }

    return DEMO_FALLBACK;
  } catch (error) {
    console.warn('Error fetching grouped categories, falling back to demo data:', error);
    return DEMO_FALLBACK;
  }
}

/**
 * Fetch single category by ID
 */
export async function getCategoryByIdAction(id: string) {
  try {
    const res = await fetch(`${API_URL}/categories/${id}`, {
      cache: 'no-store',
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Category not found', data: null };
    }

    return { success: true, data: result.data };
  } catch (error: any) {
    console.error('Error fetching category:', error);
    return { success: false, message: error.message || 'Failed to fetch category', data: null };
  }
}

function revalidateCategoryCache(id?: string) {
  try {
    updateTag('categories');
    updateTag('categories-grouped');
  } catch {
    try {
      revalidateTag('categories', { expire: 0 });
      revalidateTag('categories-grouped', { expire: 0 });
    } catch {
      // Ignore if called outside request context
    }
  }
  revalidatePath('/dashboard/categories');
  if (id) {
    revalidatePath(`/dashboard/categories/edit/${id}`);
  }
  revalidatePath('/', 'layout');
  revalidatePath('/shop', 'layout');
}

import { getAuthHeaders } from '@/lib/api-auth-headers';


/**
 * Create a new category
 */
export async function createCategoryAction(data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/categories`, {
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
        message: result.message || 'Failed to create category',
      };
    }

    revalidateCategoryCache();

    return {
      success: true,
      message: 'Category created successfully',
      category: result.data,
    };
  } catch (error: any) {
    console.error('Error creating category:', error);
    return {
      success: false,
      message: error.message || 'Failed to create category',
    };
  }
}

/**
 * Update an existing category
 */
export async function updateCategoryAction(id: string, data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/categories/${id}`, {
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
        message: result.message || 'Failed to update category',
      };
    }

    revalidateCategoryCache(id);

    return {
      success: true,
      message: 'Category updated successfully',
      category: result.data,
    };
  } catch (error: any) {
    console.error('Error updating category:', error);
    return {
      success: false,
      message: error.message || 'Failed to update category',
    };
  }
}

/**
 * Delete a category
 */
export async function deleteCategoryAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to delete category',
      };
    }

    revalidateCategoryCache(id);

    return { success: true, message: 'Category deleted successfully' };
  } catch (error: any) {
    console.error('Error deleting category:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete category',
    };
  }
}

/**
 * Get category statistics
 */
export async function getCategoryStatsAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/categories/stats`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, data: null };
    }

    return { success: true, data: result.data };
  } catch (error) {
    return { success: false, data: null };
  }
}

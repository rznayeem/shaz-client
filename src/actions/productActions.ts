'use server';

import { revalidatePath, revalidateTag, updateTag } from 'next/cache';
import type { Product } from '@/types/product';
import type { ProductDetail } from '@/types/productDetail';
import { getCategoriesAction } from './categoryActions';
import { SHAZ_FALLBACK_PRODUCTS } from '@/data/productData';

function filterFallbackProducts(query?: GetProductsQuery, sourceList: Product[] = SHAZ_FALLBACK_PRODUCTS): Product[] {
  let items = [...sourceList];
  if (query?.gender) {
    const g = query.gender.toLowerCase();
    items = items.filter(p => p.gender.toLowerCase() === g);
  }
  if (query?.category) {
    const c = query.category.toLowerCase();
    items = items.filter(p => p.category.toLowerCase() === c);
  }
  const col = query?.collection || query?.collections;
  if (col) {
    const cols = col.split(',').map(s => s.trim().toLowerCase());
    items = items.filter(p => p.collections.some(c => cols.includes(c.toLowerCase())));
  }
  if (query?.searchTerm) {
    const q = query.searchTerm.toLowerCase();
    items = items.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q)),
    );
  }
  return items.length > 0 ? items : (query?.gender || query?.category || query?.searchTerm ? [] : sourceList);
}

function mergeMissingFallbackKidsProducts(dbProducts: Product[], query?: GetProductsQuery): Product[] {
  const existingSlugs = new Set(dbProducts.map(p => p.slug));
  const fallbackKids = SHAZ_FALLBACK_PRODUCTS.filter(
    p => p.gender === 'kids' && !existingSlugs.has(p.slug),
  );
  if (fallbackKids.length === 0) return dbProducts;
  const matchingKids = filterFallbackProducts(query, fallbackKids);
  if (matchingKids.length === 0) return dbProducts;
  return [...dbProducts, ...matchingKids];
}

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_URL = getApiBaseUrl();

function revalidateProductCache(id?: string, slug?: string) {
  try {
    updateTag('products');
    if (id) {
      updateTag(`product-id-${id}`);
    }
    if (slug) {
      updateTag(`product-${slug}`);
      updateTag(`product-related-${slug}`);
      updateTag(`product-recommended-${slug}`);
    }
  } catch {
    try {
      revalidateTag('products', { expire: 0 });
      if (id) {
        revalidateTag(`product-id-${id}`, { expire: 0 });
      }
      if (slug) {
        revalidateTag(`product-${slug}`, { expire: 0 });
        revalidateTag(`product-related-${slug}`, { expire: 0 });
        revalidateTag(`product-recommended-${slug}`, { expire: 0 });
      }
    } catch {
      // Ignore if called outside request context
    }
  }
  revalidatePath('/dashboard/products');
  if (id) {
    revalidatePath(`/dashboard/products/edit/${id}`);
  }
  if (slug) {
    revalidatePath(`/product/${slug}`);
  }
  revalidatePath('/shop', 'layout');
  revalidatePath('/', 'layout');
}

import { getAuthHeaders } from '@/lib/api-auth-headers';


export async function createProductAction(data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to create product' };
    }

    revalidateProductCache(result.data?._id, result.data?.slug || data.slug);
    
    return { success: true, message: 'Product created successfully', product: result.data };
  } catch (error: any) {
    console.error('Error creating product:', error);
    return { success: false, message: error.message || 'Failed to create product' };
  }
}

export async function updateProductAction(id: string, data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to update product' };
    }

    revalidateProductCache(id, data.slug || result.data?.slug);
    
    return { success: true, message: 'Product updated successfully', product: result.data };
  } catch (error: any) {
    console.error('Error updating product:', error);
    return { success: false, message: error.message || 'Failed to update product' };
  }
}

export async function deleteProductAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to delete product' };
    }

    revalidateProductCache(id);
    
    return { success: true, message: 'Product deleted successfully' };
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return { success: false, message: error.message || 'Failed to delete product' };
  }
}

export interface GetProductsQuery {
  gender?: string;
  category?: string;
  collection?: string;
  collections?: string;
  searchTerm?: string;
  limit?: number;
  page?: number;
  sort?: string;
  noCache?: boolean;
  isPublished?: 'true' | 'false' | 'all';
  fields?: string;
}

export async function revalidateProductsAction() {
  revalidateProductCache();
  return { success: true };
}

export async function getProductsAction(query?: GetProductsQuery): Promise<{
  success: boolean;
  data: Product[];
  message?: string;
  meta?: any;
}> {
  try {
    const params = new URLSearchParams();
    if (query?.limit !== undefined) params.append('limit', String(query.limit));
    else params.append('limit', '100'); // default to 100 so all catalog products are retrieved
    if (query?.page) params.append('page', String(query.page));
    if (query?.gender) params.append('gender', query.gender);
    if (query?.category) params.append('category', query.category);
    if (query?.collection) params.append('collections', query.collection);
    if (query?.collections) params.append('collections', query.collections);
    if (query?.searchTerm) params.append('searchTerm', query.searchTerm);
    if (query?.sort) params.append('sort', query.sort);
    if (query?.isPublished) params.append('isPublished', query.isPublished);
    if (query?.fields) params.append('fields', query.fields);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const bypassCache = Boolean(query?.searchTerm || query?.noCache);

    const fetchOptions: RequestInit = bypassCache
      ? { cache: 'no-store' }
      : {
          next: {
            tags: ['products'],
            revalidate: 86400,
          },
        };

    const res = await fetch(`${API_URL}/products${qs}`, fetchOptions);
    const result = await res.json();

    if (!res.ok) {
      const fallback = filterFallbackProducts(query);
      return { success: true, data: fallback, meta: { total: fallback.length } };
    }

    const rawProducts: Product[] = Array.isArray(result.data) ? result.data : result.data?.result || [];
    const products = mergeMissingFallbackKidsProducts(rawProducts, query);
    if (products.length === 0 && !query?.searchTerm && !query?.noCache) {
      const fallback = filterFallbackProducts(query);
      return { success: true, data: fallback, meta: { total: fallback.length } };
    }
    return { success: true, data: products, meta: result.meta };
  } catch (error: any) {
    const fallback = filterFallbackProducts(query);
    return { success: true, data: fallback, meta: { total: fallback.length } };
  }
}

export interface LiveSearchCategoryMatch {
  label: string;
  path: string;
  group: string;
}

export interface LiveSearchResult {
  success: boolean;
  products: Product[];
  categories: LiveSearchCategoryMatch[];
  totalMatches: number;
}

/**
 * Ultra-fast live search Server Action for autocomplete dropdown
 * Fetches only lightweight thumbnail & title fields to minimize bandwidth and latency.
 */
export async function searchLiveProductsAction(params: {
  searchTerm: string;
  gender?: string;
  category?: string;
  collection?: string;
  limit?: number;
}): Promise<LiveSearchResult> {
  const query = (params.searchTerm || '').trim();
  if (query.length < 2) {
    return { success: true, products: [], categories: [], totalMatches: 0 };
  }

  try {
    const productsRes = await getProductsAction({
      searchTerm: query,
      gender: params.gender,
      category: params.category,
      collection: params.collection,
      limit: params.limit || 6,
      fields: 'slug,title,price,originalPrice,discount,image,gender,category,stock,collections',
    });

    const products = productsRes.data || [];
    const totalMatches = productsRes.meta?.total || products.length;

    // Dynamic match against active database categories
    const lowerQuery = query.toLowerCase();
    const categoriesRes = await getCategoriesAction({ isActive: true });
    const dbCats = Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];

    const matchedCategories: LiveSearchCategoryMatch[] = dbCats
      .filter(c => c && c.name && c.name.toLowerCase().includes(lowerQuery))
      .slice(0, 3)
      .map(c => {
        const parentSegment = (c.parentCategory || 'men').toLowerCase().replace(' collection', '').trim();
        return {
          label: c.name,
          path: c.link || `/shop/${parentSegment}/${c.slug}`,
          group: `${c.parentCategory || 'Category'} Collection`,
        };
      });

    return {
      success: true,
      products,
      categories: matchedCategories,
      totalMatches,
    };
  } catch (error) {
    console.error('Error in searchLiveProductsAction:', error);
    return { success: false, products: [], categories: [], totalMatches: 0 };
  }
}

export async function getProductByIdAction(id: string): Promise<{
  success: boolean;
  data: Product | null;
  message?: string;
}> {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch product', data: null };
    }

    return { success: true, data: result.data };
  } catch (error: any) {
    console.error('Error fetching product:', error);
    return { success: false, message: error.message || 'Failed to fetch product', data: null };
  }
}

export async function getProductBySlugAction(slug: string): Promise<{
  success: boolean;
  data: ProductDetail | null;
  message?: string;
}> {
  try {
    const res = await fetch(`${API_URL}/products/slug/${slug}`, {
      next: {
        tags: ['products', `product-${slug}`],
        revalidate: 86400,
      },
    });

    const result = await res.json();

    if (!res.ok || !result.data) {
      const fallback =
        SHAZ_FALLBACK_PRODUCTS.find(p => p.slug === slug) || SHAZ_FALLBACK_PRODUCTS[0];
      return { success: Boolean(fallback), data: fallback || null };
    }

    const dbProduct = result.data as ProductDetail;
    const fallbackMatch = SHAZ_FALLBACK_PRODUCTS.find(p => p.slug === slug);
    if (fallbackMatch && Array.isArray(dbProduct.colors)) {
      // Only hydrate hardcoded fallback color images when the product still uses
      // its untouched seeded main image; once updated in dashboard, never override
      // the admin's uploaded image with stale local fallback images.
      const isUntouchedSeededImage = dbProduct.image === fallbackMatch.image;
      dbProduct.colors = dbProduct.colors.map(c => {
        const fbColor = fallbackMatch.colors.find(
          fc => fc.name.toLowerCase() === c.name.toLowerCase(),
        );
        return {
          ...c,
          image: c.image || (isUntouchedSeededImage ? fbColor?.image : undefined),
          labelBn: c.labelBn || fbColor?.labelBn,
        };
      });
    }

    return { success: true, data: dbProduct };
  } catch (error: any) {
    const fallback =
      SHAZ_FALLBACK_PRODUCTS.find(p => p.slug === slug) || SHAZ_FALLBACK_PRODUCTS[0];
    return { success: Boolean(fallback), data: fallback || null };
  }
}

export async function getRelatedProductsAction(slug: string, limit = 8): Promise<{
  success: boolean;
  data: Product[];
  message?: string;
}> {
  try {
    const res = await fetch(`${API_URL}/products/slug/${slug}/related?limit=${limit}`, {
      next: {
        tags: ['products', `product-related-${slug}`],
        revalidate: 86400,
      },
    });

    const result = await res.json();
    if (!res.ok || !Array.isArray(result.data) || result.data.length === 0) {
      return {
        success: true,
        data: SHAZ_FALLBACK_PRODUCTS.filter(p => p.slug !== slug).slice(0, limit),
      };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return {
      success: true,
      data: SHAZ_FALLBACK_PRODUCTS.filter(p => p.slug !== slug).slice(0, limit),
    };
  }
}

export async function getRecommendedProductsAction(slug: string, limit = 8): Promise<{
  success: boolean;
  data: Product[];
  message?: string;
}> {
  try {
    const res = await fetch(`${API_URL}/products/slug/${slug}/recommended?limit=${limit}`, {
      next: {
        tags: ['products', `product-recommended-${slug}`],
        revalidate: 86400,
      },
    });

    const result = await res.json();
    if (!res.ok || !Array.isArray(result.data) || result.data.length === 0) {
      return {
        success: true,
        data: SHAZ_FALLBACK_PRODUCTS.filter(p => p.slug !== slug).slice(0, limit),
      };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return {
      success: true,
      data: SHAZ_FALLBACK_PRODUCTS.filter(p => p.slug !== slug).slice(0, limit),
    };
  }
}

export async function checkProductStockAction(
  slug: string,
  color?: string,
  size?: string,
): Promise<{
  success: boolean;
  data: {
    exists: boolean;
    variantExists?: boolean;
    inStock: boolean;
    stock: number;
    totalStock: number;
    sku?: string;
    color?: string;
    size?: string;
    lowStock?: boolean;
    hasVariants?: boolean;
    variants?: any[];
  } | null;
  message?: string;
}> {
  try {
    const params = new URLSearchParams();
    if (color) params.append('color', color);
    if (size) params.append('size', size);
    const queryString = params.toString() ? `?${params.toString()}` : '';

    const res = await fetch(`${API_URL}/products/slug/${slug}/stock${queryString}`, {
      cache: 'no-store',
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to check stock', data: null };
    }

    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Failed to check stock', data: null };
  }
}


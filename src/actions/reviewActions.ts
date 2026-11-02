'use server';

import { revalidatePath, revalidateTag, updateTag } from 'next/cache';
import type { Review, ReviewSummary, ReviewStats } from '@/types/review';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_URL = getApiBaseUrl();

function revalidateReviewCache(productSlug?: string) {
  try {
    updateTag('reviews');
    if (productSlug) {
      updateTag(`reviews-${productSlug}`);
      updateTag(`product-${productSlug}`);
    }
  } catch {
    try {
      revalidateTag('reviews', { expire: 0 });
      if (productSlug) {
        revalidateTag(`reviews-${productSlug}`, { expire: 0 });
        revalidateTag(`product-${productSlug}`, { expire: 0 });
      }
    } catch {
      // Ignore if called outside request context
    }
  }
  revalidatePath('/dashboard/reviews');
  if (productSlug) {
    revalidatePath(`/product/${productSlug}`);
  }
}

import { getAuthHeaders } from '@/lib/api-auth-headers';


export async function submitReviewAction(data: {
  productSlug: string;
  rating: number;
  title?: string;
  content: string;
  reviewerName: string;
  reviewerEmail?: string;
  reviewerPhone?: string;
}) {
  try {
    const res = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to submit review',
      };
    }

    revalidateReviewCache(data.productSlug);

    return { success: true, message: 'Review submitted successfully!' };
  } catch (error: any) {
    console.error('Error submitting review:', error);
    return {
      success: false,
      message: error.message || 'Failed to submit review',
    };
  }
}

// ─── Public: Get reviews for a product ───────────────────────────
export async function getProductReviewsAction(slug: string): Promise<{
  success: boolean;
  data: Review[];
  message?: string;
}> {
  try {
    const res = await fetch(`${API_URL}/reviews/product/${slug}`, {
      next: {
        tags: ['reviews', `reviews-${slug}`],
        revalidate: 3600,
      },
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, data: [], message: result.message };
    }

    return { success: true, data: result.data || [] };
  } catch (error: any) {
    console.error('Error fetching reviews:', error);
    return { success: false, data: [] };
  }
}

// ─── Public: Get review summary for a product ────────────────────
export async function getReviewSummaryAction(slug: string): Promise<{
  success: boolean;
  data: ReviewSummary | null;
  message?: string;
}> {
  try {
    const res = await fetch(`${API_URL}/reviews/product/${slug}/summary`, {
      next: {
        tags: ['reviews', `reviews-${slug}`],
        revalidate: 3600,
      },
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, data: null };
    }

    return { success: true, data: result.data };
  } catch (error: any) {
    console.error('Error fetching review summary:', error);
    return { success: false, data: null };
  }
}

// ─── Admin: Get all reviews ──────────────────────────────────────
export async function getAdminReviewsAction(query?: {
  status?: string;
  page?: number;
  limit?: number;
  searchTerm?: string;
}): Promise<{
  success: boolean;
  data: Review[];
  meta?: any;
  message?: string;
}> {
  try {
    const params = new URLSearchParams();
    if (query?.status && query.status !== 'all')
      params.append('status', query.status);
    if (query?.page) params.append('page', String(query.page));
    if (query?.limit) params.append('limit', String(query.limit));
    else params.append('limit', '50');
    if (query?.searchTerm) params.append('searchTerm', query.searchTerm);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/reviews/admin${qs}`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, data: [], message: result.message };
    }

    return { success: true, data: result.data || [], meta: result.meta };
  } catch (error: any) {
    console.error('Error fetching admin reviews:', error);
    return { success: false, data: [] };
  }
}

// ─── Admin: Get review stats ─────────────────────────────────────
export async function getReviewStatsAction(): Promise<{
  success: boolean;
  data: ReviewStats | null;
}> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/reviews/admin/stats`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, data: null };
    }

    return { success: true, data: result.data };
  } catch (error: any) {
    console.error('Error fetching review stats:', error);
    return { success: false, data: null };
  }
}

// ─── Admin: Update review status ─────────────────────────────────
export async function updateReviewStatusAction(
  id: string,
  status: 'APPROVED' | 'REJECTED',
  adminNote?: string,
) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/reviews/admin/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ status, adminNote }),
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to update review',
      };
    }

    revalidateReviewCache(result.data?.productSlug);

    return {
      success: true,
      message: `Review ${status.toLowerCase()} successfully`,
    };
  } catch (error: any) {
    console.error('Error updating review status:', error);
    return {
      success: false,
      message: error.message || 'Failed to update review',
    };
  }
}

// ─── Admin: Delete review ────────────────────────────────────────
export async function deleteReviewAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/reviews/admin/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to delete review',
      };
    }

    revalidateReviewCache(result.data?.productSlug);

    return { success: true, message: 'Review deleted successfully' };
  } catch (error: any) {
    console.error('Error deleting review:', error);
    return {
      success: false,
      message: error.message || 'Failed to delete review',
    };
  }
}

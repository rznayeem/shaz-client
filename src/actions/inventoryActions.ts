'use server';

import { revalidatePath } from 'next/cache';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

import { getAuthHeaders } from '@/lib/api-auth-headers';


// ─── Inventory Overview ───────────────────────────────────────────
export async function getInventoryOverviewAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/stock-logs/inventory`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch inventory overview', data: null };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: null };
  }
}

// ─── Stock Movement Logs ──────────────────────────────────────────
export async function getStockLogsAction(query?: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const queryString = query ? `?${query}` : '?sort=-createdAt&limit=50';
    const res = await fetch(`${API_BASE_URL}/stock-logs${queryString}`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch stock logs', data: [] };
    }
    return { success: true, data: result.data || [], meta: result.meta };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: [] };
  }
}

// ─── Stock Logs for a Specific Product ────────────────────────────
export async function getProductStockLogsAction(productId: string, query?: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const queryString = query ? `?${query}` : '?sort=-createdAt&limit=20';
    const res = await fetch(`${API_BASE_URL}/stock-logs/product/${productId}${queryString}`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch product stock logs', data: [] };
    }
    return { success: true, data: result.data || [], meta: result.meta };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: [] };
  }
}

// ─── Manual Stock Adjustment ──────────────────────────────────────
export async function adjustStockAction(data: {
  productId: string;
  adjustment: number;
  reason: string;
  note?: string;
  color?: string;
  size?: string;
}) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/stock-logs/adjust`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to adjust stock' };
    }

    revalidatePath('/dashboard/inventory');
    revalidatePath('/dashboard/products');
    revalidatePath('/shop');
    if (result.data?.product?.slug) {
      revalidatePath(`/product/${result.data.product.slug}`);
    }
    return { success: true, message: 'Stock adjusted successfully', data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

'use server';

import { revalidatePath } from 'next/cache';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

import { getAuthHeaders } from '@/lib/api-auth-headers';


// ─── Get All Coupons ──────────────────────────────────────────────
export async function getCouponsAction(query?: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const qs = query ? `?${query}` : '?sort=-createdAt&limit=100';
    const res = await fetch(`${API_BASE_URL}/coupons${qs}`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) return { success: false, message: result.message, data: [] };
    return { success: true, data: result.data || [], meta: result.meta };
  } catch (error: any) {
    return { success: false, message: error.message, data: [] };
  }
}

// ─── Get Single Coupon ────────────────────────────────────────────
export async function getCouponAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/coupons/${id}`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) return { success: false, message: result.message, data: null };
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message, data: null };
  }
}

// ─── Create Coupon ────────────────────────────────────────────────
export async function createCouponAction(data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/coupons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) return { success: false, message: result.message || 'Failed to create coupon' };
    revalidatePath('/dashboard/coupons');
    return { success: true, message: 'Coupon created successfully', data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

// ─── Update Coupon ────────────────────────────────────────────────
export async function updateCouponAction(id: string, data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/coupons/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) return { success: false, message: result.message || 'Failed to update coupon' };
    revalidatePath('/dashboard/coupons');
    return { success: true, message: 'Coupon updated successfully', data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

// ─── Delete Coupon ────────────────────────────────────────────────
export async function deleteCouponAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/coupons/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) return { success: false, message: result.message || 'Failed to delete coupon' };
    revalidatePath('/dashboard/coupons');
    return { success: true, message: 'Coupon deleted successfully' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

// ─── Validate Coupon (public — checkout) ──────────────────────────
export async function validateCouponAction(data: {
  code: string;
  orderTotal: number;
  productIds?: string[];
  categories?: string[];
  customerPhone?: string;
}) {
  try {
    const res = await fetch(`${API_BASE_URL}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message, data: { valid: false, message: 'Failed to validate coupon' } };
  }
}

// ─── Coupon Stats ─────────────────────────────────────────────────
export async function getCouponStatsAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/coupons/stats`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) return { success: false, data: null };
    return { success: true, data: result.data };
  } catch {
    return { success: false, data: null };
  }
}

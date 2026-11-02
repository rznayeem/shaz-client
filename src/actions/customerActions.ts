'use server';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

import { getAuthHeaders } from '@/lib/api-auth-headers';


// ─── Get All Customers ────────────────────────────────────────────
export async function getCustomersAction(query?: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const qs = query ? `?${query}` : '?sort=-totalOrders&limit=100';
    const res = await fetch(`${API_BASE_URL}/customers${qs}`, {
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

// ─── Get Customer Profile ─────────────────────────────────────────
export async function getCustomerProfileAction(phone: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/customers/${encodeURIComponent(phone)}`, {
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

// ─── Customer Analytics ───────────────────────────────────────────
export async function getCustomerAnalyticsAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/customers/analytics`, {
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

// ─── Toggle Block Customer ────────────────────────────────────────
export async function toggleBlockCustomerAction(phone: string, block: boolean) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/customers/toggle-block`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ phone, block }),
    });
    const result = await res.json();
    if (!res.ok) return { success: false, message: result.message };
    return { success: true, message: result.message, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

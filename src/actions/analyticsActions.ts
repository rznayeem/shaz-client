'use server';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

import { getAuthHeaders } from '@/lib/api-auth-headers';


// ─── Dashboard Analytics ──────────────────────────────────────────
export async function getAnalyticsAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/analytics`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch analytics', data: null };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: null };
  }
}

// ─── Order Stats (existing stats endpoint) ────────────────────────
export async function getOrderStatsAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/stats`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch stats', data: null };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: null };
  }
}

// ─── Advanced Reports with multi-dimensional filtering ────────────
export async function getAdvancedReportsAction(params?: {
  period?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  source?: string;
  paymentMethod?: string;
  district?: string;
}) {
  try {
    const authHeaders = await getAuthHeaders();
    const searchParams = new URLSearchParams();
    if (params?.period) searchParams.append('period', params.period);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    if (params?.status && params.status !== 'ALL') searchParams.append('status', params.status);
    if (params?.source && params.source !== 'ALL') searchParams.append('source', params.source);
    if (params?.paymentMethod && params.paymentMethod !== 'ALL') searchParams.append('paymentMethod', params.paymentMethod);
    if (params?.district && params.district !== 'ALL') searchParams.append('district', params.district);

    const qs = searchParams.toString() ? `?${searchParams.toString()}` : '';
    const res = await fetch(`${API_BASE_URL}/orders/reports${qs}`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch reports', data: null };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: null };
  }
}

'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

function revalidateOrderWorkflowPaths(orderId?: string) {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/orders');
  revalidatePath('/dashboard/inventory');
  revalidatePath('/dashboard/customers');
  revalidatePath('/dashboard/reports');
  if (orderId) {
    revalidatePath(`/dashboard/orders/${orderId}`);
    revalidatePath(`/dashboard/orders/edit/${orderId}`);
  }
}

async function getForwardedClientIpHeader(): Promise<Record<string, string>> {
  try {
    const reqHeaders = await headers();
    const forwardedFor = reqHeaders.get('x-forwarded-for');
    const realIp = reqHeaders.get('x-real-ip');
    const ip = forwardedFor?.split(',')[0]?.trim() || realIp?.trim();
    return ip ? { 'x-client-ip': ip } : {};
  } catch {
    return {};
  }
}

// We can refine this type based on the backend schema
export interface CreateOrderPayload {
  customer: {
    name: string;
    phone: string;
    address: string;
    district?: string;
    upazila?: string;
  };
  items: Array<{
    product?: string;
    title: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
    color?: string;
    size?: string;
    image?: string;
  }>;
  coupon?: {
    code: string;
    discount?: number;
  };
  financials: {
    subtotal: number;
    deliveryCharge: number;
    discount?: number;
    total: number;
  };
  status?: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'RETURNED' | 'CANCELLED';
  payment: {
    method: 'COD' | 'BKASH' | 'SSLCOMMERZ' | 'NAGAD' | 'BANK_TRANSFER';
    status?: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
    transactionId?: string;
    partialAmount?: number;
  };
  source?: 'WEB' | 'FACEBOOK' | 'WHATSAPP' | 'MANUAL' | 'PHONE';
  internalNotes?: string;
  customerNotes?: string;
}

import { getAuthHeaders } from '@/lib/api-auth-headers';

export async function createOrderAction(data: CreateOrderPayload) {
  try {
    const [authHeaders, clientIpHeaders] = await Promise.all([
      getAuthHeaders(),
      getForwardedClientIpHeader(),
    ]);
    const reqHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...clientIpHeaders,
    };

    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: reqHeaders,
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to place order' };
    }

    revalidateOrderWorkflowPaths(result.data?._id);
    return { success: true, message: 'Order placed successfully', data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}


export async function getOrdersAction(query?: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const queryString = query ? `?${query}` : '';
    const res = await fetch(`${API_BASE_URL}/orders${queryString}`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch orders', data: [] };
    }

    return { success: true, data: result.data || [], meta: result.meta };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: [] };
  }
}

export async function getOrderByIdAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
      cache: 'no-store',
      headers: authHeaders,
    });

    const result = await res.json();

    if (res.ok) {
      return { success: true, data: result.data };
    }

    // Customer / Guest fallback: if unauthorized for admin view, retrieve customer tracking details
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      const trackRes = await fetch(`${API_BASE_URL}/orders/track/${encodeURIComponent(id)}`, {
        cache: 'no-store',
      });
      const trackResult = await trackRes.json();
      if (trackRes.ok && trackResult.data) {
        return { success: true, data: trackResult.data };
      }
    }

    return { success: false, message: result.message || 'Failed to fetch order' };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

export async function trackOrderAction(orderId: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/orders/track/${encodeURIComponent(orderId.trim())}`, {
      cache: 'no-store',
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to find order' };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Failed to track order' };
  }
}

export async function getMyOrdersAction(query?: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const qs = query ? `?${query}` : '';
    const res = await fetch(`${API_BASE_URL}/orders/my-orders${qs}`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to retrieve orders', data: [] };
    }
    return { success: true, data: result.data || [], meta: result.meta };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: [] };
  }
}


export async function updateOrderStatusAction(id: string, data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to update order status' };
    }

    revalidateOrderWorkflowPaths(id);
    return {
      success: true,
      message: result.message || 'Order status updated successfully',
      data: result.data?.order || result.data,
      courierInfo: result.data?.courierInfo,
      courierWarning: result.data?.courierWarning,
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

export async function updateOrderAction(id: string, data: any) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to update order' };
    }

    revalidateOrderWorkflowPaths(id);
    return { success: true, message: 'Order updated successfully', data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

export async function deleteOrderAction(id: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to delete order' };
    }

    revalidateOrderWorkflowPaths(id);
    return { success: true, message: 'Order deleted successfully' };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

export interface OrderAnalyticsStats {
  allTime: {
    total: number;
    pending: number;
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
    returned: number;
    cancelled: number;
    grossRevenue: number;
    deliveredRevenue: number;
    returnLoss: number;
  };
  today: {
    total: number;
    pending: number;
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
    returned: number;
    cancelled: number;
    grossRevenue: number;
    deliveredRevenue: number;
    returnLoss: number;
  };
}

export async function getOrderStatsAction(): Promise<{
  success: boolean;
  data?: OrderAnalyticsStats;
  message?: string;
}> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/stats`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch order statistics' };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

export async function getCustomerFraudCheckAction(phone: string, force: boolean = false) {
  try {
    const authHeaders = await getAuthHeaders();
    const clean = phone.replace(/\D/g, '').slice(-11);
    const query = force ? '?force=true' : '';
    const res = await fetch(`${API_BASE_URL}/orders/fraud-check/${clean}${query}`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to check customer history' };
    }
    return { success: true, data: result.data };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong' };
  }
}

export async function getBatchCustomerFraudCheckAction(phones: string[], force: boolean = false) {
  try {
    const authHeaders = await getAuthHeaders();
    const unique = Array.from(new Set(phones.map(p => p.replace(/\D/g, '').slice(-11)))).filter(Boolean);
    if (unique.length === 0) {
      return { success: true, data: {} };
    }
    const query = `?phones=${encodeURIComponent(unique.join(','))}${force ? '&force=true' : ''}`;
    const res = await fetch(`${API_BASE_URL}/orders/fraud-check/batch${query}`, {
      cache: 'no-store',
      headers: authHeaders,
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to fetch batch customer courier data', data: {} };
    }
    return { success: true, data: result.data || {} };
  } catch (error: any) {
    return { success: false, message: error.message || 'Something went wrong', data: {} };
  }
}

export async function dispatchOrderToCourierAction(
  orderId: string,
  provider?: 'STEADFAST' | 'PATHAO' | 'REDX' | 'MANUAL',
) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/${orderId}/courier/dispatch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({ provider }),
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to dispatch order to courier' };
    }

    revalidateOrderWorkflowPaths(orderId);
    return {
      success: true,
      message: result.message || `Parcel successfully booked with ${provider || 'Courier'}`,
      data: result.data,
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Courier booking connection error' };
  }
}

export async function syncOrderCourierStatusAction(orderId: string) {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/${orderId}/courier/sync`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to sync courier status' };
    }

    revalidateOrderWorkflowPaths(orderId);
    return {
      success: true,
      message: result.message || 'Courier status updated',
      data: result.data,
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Failed to sync courier' };
  }
}

export async function syncAllActiveCouriersAction() {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/orders/courier/sync-all`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
    });

    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to sync active shipments' };
    }

    revalidateOrderWorkflowPaths();
    return {
      success: true,
      message: result.message || 'All active shipments synchronized successfully',
      data: result.data,
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Failed to synchronize shipments' };
  }
}



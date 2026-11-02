'use server';

import { cookies } from 'next/headers';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

async function getAuthHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const cookieHeader = allCookies.map((c) => `${c.name}=${c.value}`).join('; ');
  return {
    'Content-Type': 'application/json',
    Cookie: cookieHeader,
  };
}

export interface SavedAddress {
  _id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  district: string;
  upazila: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressFormData {
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  district: string;
  upazila: string;
  isDefault?: boolean;
}

// ─── GET all saved addresses ─────────────────────────────────────
export async function getMyAddressesAction(): Promise<{
  success: boolean;
  data: SavedAddress[];
  message?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/addresses`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, data: [], message: result.message };
    }
    return { success: true, data: result.data || [] };
  } catch {
    return { success: false, data: [], message: 'Failed to load addresses' };
  }
}

// ─── CREATE a new address ────────────────────────────────────────
export async function createAddressAction(data: AddressFormData): Promise<{
  success: boolean;
  data?: SavedAddress;
  message?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/addresses`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to save address' };
    }
    return { success: true, data: result.data, message: 'Address saved successfully' };
  } catch {
    return { success: false, message: 'Network error while saving address' };
  }
}

// ─── UPDATE an address ───────────────────────────────────────────
export async function updateAddressAction(id: string, data: Partial<AddressFormData>): Promise<{
  success: boolean;
  data?: SavedAddress;
  message?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/addresses/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to update address' };
    }
    return { success: true, data: result.data, message: 'Address updated' };
  } catch {
    return { success: false, message: 'Network error while updating address' };
  }
}

// ─── DELETE an address ───────────────────────────────────────────
export async function deleteAddressAction(id: string): Promise<{
  success: boolean;
  message?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/addresses/${id}`, {
      method: 'DELETE',
      headers,
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to delete address' };
    }
    return { success: true, message: 'Address deleted' };
  } catch {
    return { success: false, message: 'Network error while deleting address' };
  }
}

// ─── SET DEFAULT address ─────────────────────────────────────────
export async function setDefaultAddressAction(id: string): Promise<{
  success: boolean;
  message?: string;
}> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/addresses/${id}/default`, {
      method: 'PATCH',
      headers,
    });
    const result = await res.json();
    if (!res.ok) {
      return { success: false, message: result.message || 'Failed to set default' };
    }
    return { success: true, message: 'Default address updated' };
  } catch {
    return { success: false, message: 'Network error' };
  }
}

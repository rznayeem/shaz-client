'use server';

import { revalidatePath, revalidateTag, updateTag } from 'next/cache';
import { getAuthHeaders } from '@/lib/api-auth-headers';
import {
  HeroConfigData,
  DEFAULT_HERO_CLIENT_CONFIG,
} from '@/types/hero';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_URL = getApiBaseUrl();

// ─── Get Hero Config ──────────────────────────────────────────────
export async function getHeroConfigAction(): Promise<{
  success: boolean;
  data: HeroConfigData;
}> {
  try {
    const res = await fetch(`${API_URL}/hero`, {
      next: {
        tags: ['hero-config'],
        revalidate: 86400,
      },
    });

    if (!res.ok) {
      return { success: false, data: DEFAULT_HERO_CLIENT_CONFIG };
    }

    const json = await res.json();
    return {
      success: true,
      data: json.data || DEFAULT_HERO_CLIENT_CONFIG,
    };
  } catch (error) {
    console.error('Failed to fetch hero config:', error);
    return { success: false, data: DEFAULT_HERO_CLIENT_CONFIG };
  }
}

// ─── Update Hero Config ───────────────────────────────────────────
export async function updateHeroConfigAction(payload: Partial<HeroConfigData>): Promise<{
  success: boolean;
  message?: string;
  data?: HeroConfigData;
}> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/hero`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || 'Failed to update hero configuration',
      };
    }

    try {
      updateTag('hero-config');
    } catch {
      try {
        revalidateTag('hero-config', { expire: 0 });
      } catch {
        // Ignore if called outside request context
      }
    }
    revalidatePath('/');
    revalidatePath('/dashboard/hero');
    return {
      success: true,
      message: 'Hero configuration updated successfully',
      data: json.data,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || 'Something went wrong while updating hero configuration',
    };
  }
}

// ─── Reset Hero Config ───────────────────────────────────────────
export async function resetHeroConfigAction(): Promise<{
  success: boolean;
  message?: string;
  data?: HeroConfigData;
}> {
  try {
    const authHeaders = await getAuthHeaders();
    const res = await fetch(`${API_URL}/hero/reset`, {
      method: 'POST',
      headers: authHeaders,
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || 'Failed to reset hero configuration',
      };
    }

    try {
      updateTag('hero-config');
    } catch {
      try {
        revalidateTag('hero-config', { expire: 0 });
      } catch {
        // Ignore if called outside request context
      }
    }
    revalidatePath('/');
    revalidatePath('/dashboard/hero');
    return {
      success: true,
      message: 'Hero configuration reset to defaults',
      data: json.data,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || 'Something went wrong while resetting hero configuration',
    };
  }
}

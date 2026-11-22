'use client';

export type OrderSourceType = 'WEB' | 'FACEBOOK' | 'WHATSAPP' | 'MANUAL' | 'PHONE';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: (...args: unknown[]) => void;
  }
}

const SOURCE_STORAGE_KEY = 'shaz_order_source';
const PURCHASE_TRACKED_PREFIX = 'shaz_meta_purchase_';

/**
 * Checks if a string is a valid 24-character MongoDB ObjectId.
 */
export function isValidObjectId(value?: string | null): boolean {
  return Boolean(value && /^[0-9a-fA-F]{24}$/.test(value));
}

/**
 * Resolves the authoritative product reference to send to shaz-server.
 * Backend accepts either a valid MongoDB ObjectId or a product slug.
 * Never returns undefined or a local fallback ID like "shaz-kids-2" when slug exists.
 */
export function resolveOrderProductRef(
  productId?: string | null,
  slug?: string | null,
): string | undefined {
  if (isValidObjectId(productId)) {
    return productId as string;
  }
  if (slug && slug.trim()) {
    return slug.trim();
  }
  if (productId && productId.trim()) {
    return productId.trim();
  }
  return undefined;
}

/**
 * Captures Meta / Facebook / Instagram / WhatsApp attribution from URL query params or referrer
 * and stores it in sessionStorage so attribution persists across multi-page navigation.
 */
export function captureOrderSourceFromUrl(): OrderSourceType {
  if (typeof window === 'undefined') return 'WEB';

  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = (params.get('utm_source') || '').toLowerCase().trim();
    const hasFbclid = params.has('fbclid');
    const referrer = (document.referrer || '').toLowerCase();

    let detected: OrderSourceType | null = null;

    if (
      hasFbclid ||
      utmSource.includes('fb') ||
      utmSource.includes('facebook') ||
      utmSource.includes('ig') ||
      utmSource.includes('instagram') ||
      utmSource.includes('meta') ||
      referrer.includes('facebook.com') ||
      referrer.includes('fb.com') ||
      referrer.includes('instagram.com') ||
      referrer.includes('l.instagram.com')
    ) {
      detected = 'FACEBOOK';
    } else if (
      utmSource.includes('whatsapp') ||
      utmSource === 'wa' ||
      referrer.includes('whatsapp.com') ||
      referrer.includes('wa.me')
    ) {
      detected = 'WHATSAPP';
    }

    if (detected) {
      sessionStorage.setItem(SOURCE_STORAGE_KEY, detected);
      return detected;
    }

    const stored = sessionStorage.getItem(SOURCE_STORAGE_KEY) as OrderSourceType | null;
    if (stored === 'FACEBOOK' || stored === 'WHATSAPP' || stored === 'WEB') {
      return stored;
    }
  } catch {
    // Ignore storage errors in restricted WebViews
  }

  return 'WEB';
}

/**
 * Returns the detected order source ('FACEBOOK' | 'WHATSAPP' | 'WEB') for checkout submissions.
 */
export function getDetectedOrderSource(): OrderSourceType {
  return captureOrderSourceFromUrl();
}

/**
 * Safely fires a Meta Pixel standard event if fbq is loaded.
 */
export function trackMetaEvent(
  eventName: 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase',
  params?: Record<string, unknown>,
  eventID?: string,
) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return;
  }

  try {
    if (eventID) {
      window.fbq('track', eventName, params || {}, { eventID });
    } else if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
  } catch {
    // Non-blocking analytics
  }
}

export interface MetaPurchaseItem {
  product?: string | { _id?: string; slug?: string } | null;
  sku?: string;
  title?: string;
  quantity?: number;
  unitPrice?: number;
}

/**
 * Fires Meta Pixel Purchase event once per orderId (prevents duplicate conversions on page refresh).
 */
export function trackMetaPurchaseOnce(order: {
  orderId: string;
  total: number;
  items?: MetaPurchaseItem[];
}) {
  if (typeof window === 'undefined' || !order.orderId) return;

  const storageKey = `${PURCHASE_TRACKED_PREFIX}${order.orderId}`;
  try {
    if (sessionStorage.getItem(storageKey)) {
      return;
    }
  } catch {
    // Continue if storage blocked
  }

  const contentIds = (order.items || [])
    .map(item => {
      if (typeof item.product === 'string') return item.product;
      if (item.product?.slug) return item.product.slug;
      if (item.product?._id) return String(item.product._id);
      return item.sku || item.title;
    })
    .filter((id): id is string => Boolean(id));

  const numItems = (order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  trackMetaEvent(
    'Purchase',
    {
      value: Number(order.total) || 0,
      currency: 'BDT',
      content_type: 'product',
      content_ids: contentIds,
      num_items: Math.max(1, numItems),
      order_id: order.orderId,
    },
    `purchase_${order.orderId}`,
  );

  try {
    sessionStorage.setItem(storageKey, '1');
  } catch {
    // Ignore storage error
  }
}

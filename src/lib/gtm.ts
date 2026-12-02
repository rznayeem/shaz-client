'use client';

import { sendGTMEvent } from '@next/third-parties/google';

export const GTM_CONTAINER_ID =
  process.env.NEXT_PUBLIC_GTM_ID?.trim() || 'GTM-533C9J3L';

export type OrderSourceType =
  | 'WEB'
  | 'FACEBOOK'
  | 'WHATSAPP'
  | 'MANUAL'
  | 'PHONE';

export interface GTMEcommerceItem {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity: number;
}

export interface GTMUserData {
  fn?: string;
  ln?: string;
  ph?: string;
  ct?: string;
  country?: string;
}

export interface MetaPurchaseItem {
  product?: string | { _id?: string; slug?: string; category?: string } | null;
  sku?: string;
  title?: string;
  category?: string;
  color?: string;
  size?: string;
  quantity?: number;
  unitPrice?: number;
}

const SOURCE_STORAGE_KEY = 'shaz_order_source';
const PURCHASE_TRACKED_PREFIX = 'shaz_gtm_purchase_';

/**
 * Checks if a string is a valid 24-character MongoDB ObjectId.
 */
export function isValidObjectId(value?: string | null): boolean {
  return Boolean(value && /^[0-9a-fA-F]{24}$/.test(value));
}

/**
 * Resolves the authoritative product reference to send to shaz-server.
 * Backend accepts either a valid MongoDB ObjectId or a product slug.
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

    const stored = sessionStorage.getItem(
      SOURCE_STORAGE_KEY,
    ) as OrderSourceType | null;
    if (stored === 'FACEBOOK' || stored === 'WHATSAPP' || stored === 'WEB') {
      return stored;
    }
  } catch {
    // Ignore storage errors in restricted in-app browsers
  }

  return 'WEB';
}

export function getDetectedOrderSource(): OrderSourceType {
  return captureOrderSourceFromUrl();
}

function generateEventId(prefix: string, seed?: string): string {
  if (seed) return `${prefix}_${seed}`;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function normalizePhoneForMeta(phone?: string): string | undefined {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, '');
  if (!digits) return undefined;
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('01') && digits.length === 11) return `88${digits}`;
  return digits;
}

function buildUserData(input?: {
  name?: string;
  phone?: string;
  district?: string;
}): GTMUserData | undefined {
  if (!input) return undefined;
  const parts = (input.name || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const fn = parts[0] || undefined;
  const ln = parts.length > 1 ? parts.slice(1).join(' ') : undefined;
  const ph = normalizePhoneForMeta(input.phone);
  const ct = (input.district || '').trim().toLowerCase() || undefined;

  if (!fn && !ph && !ct) return undefined;
  return {
    ...(fn ? { fn } : {}),
    ...(ln ? { ln } : {}),
    ...(ph ? { ph } : {}),
    ...(ct ? { ct } : {}),
    country: 'bd',
  };
}

function buildMetaPayload(
  items: GTMEcommerceItem[],
  value: number,
  eventId: string,
  extra?: Record<string, unknown>,
) {
  const numItems = items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);
  const primary = items[0];
  return {
    event_id: eventId,
    content_type: 'product',
    content_ids: items.map(i => i.item_id).filter(Boolean),
    content_name: primary?.item_name || '',
    content_category: primary?.item_category || 'apparel',
    contents: items.map(i => ({
      id: i.item_id,
      quantity: i.quantity || 1,
      item_price: i.price,
    })),
    value: Number(value) || 0,
    currency: 'BDT',
    num_items: Math.max(1, numItems),
    ...extra,
  };
}

/**
 * Low-level safe push to Google Tag Manager dataLayer via @next/third-parties.
 * Clears previous ecommerce object first per official GTM best practice.
 */
function pushEcommerceEvent(
  eventName: string,
  ecommerce: Record<string, unknown>,
  metaPixel: Record<string, unknown>,
  extra?: Record<string, unknown>,
) {
  if (typeof window === 'undefined') return;
  try {
    // Clear previous ecommerce object so GTM never inherits stale items
    sendGTMEvent({ ecommerce: null });
    sendGTMEvent({
      event: eventName,
      event_id: metaPixel.event_id,
      order_source: getDetectedOrderSource(),
      ecommerce,
      meta_pixel: metaPixel,
      ...extra,
    });
  } catch {
    // Non-blocking analytics
  }
}

export function pushVirtualPageView(path: string, title?: string) {
  if (typeof window === 'undefined') return;
  try {
    sendGTMEvent({
      event: 'virtual_page_view',
      event_id: generateEventId('pv'),
      page_path: path,
      page_location: window.location.href,
      page_title: title || document.title,
      order_source: getDetectedOrderSource(),
    });
  } catch {
    // Non-blocking analytics
  }
}

export function trackViewItem(params: {
  id: string;
  name: string;
  category?: string;
  price: number;
  variant?: string;
}) {
  const item: GTMEcommerceItem = {
    item_id: params.id,
    item_name: params.name,
    item_brand: 'SHAZ',
    item_category: params.category || 'apparel',
    ...(params.variant ? { item_variant: params.variant } : {}),
    price: Number(params.price) || 0,
    quantity: 1,
  };
  const eventId = generateEventId('vc', params.id);
  pushEcommerceEvent(
    'view_item',
    { currency: 'BDT', value: item.price, items: [item] },
    buildMetaPayload([item], item.price, eventId),
  );
}

export function trackAddToCart(params: {
  id: string;
  name: string;
  category?: string;
  variant?: string;
  price: number;
  quantity: number;
}) {
  const qty = Math.max(1, Number(params.quantity) || 1);
  const value = (Number(params.price) || 0) * qty;
  const item: GTMEcommerceItem = {
    item_id: params.id,
    item_name: params.name,
    item_brand: 'SHAZ',
    item_category: params.category || 'apparel',
    ...(params.variant ? { item_variant: params.variant } : {}),
    price: Number(params.price) || 0,
    quantity: qty,
  };
  const eventId = generateEventId('atc', params.id);
  pushEcommerceEvent(
    'add_to_cart',
    { currency: 'BDT', value, items: [item] },
    buildMetaPayload([item], value, eventId),
  );
}

export function trackRemoveFromCart(params: {
  id: string;
  name: string;
  variant?: string;
  price: number;
  quantity: number;
}) {
  const qty = Math.max(1, Number(params.quantity) || 1);
  const value = (Number(params.price) || 0) * qty;
  const item: GTMEcommerceItem = {
    item_id: params.id,
    item_name: params.name,
    item_brand: 'SHAZ',
    ...(params.variant ? { item_variant: params.variant } : {}),
    price: Number(params.price) || 0,
    quantity: qty,
  };
  const eventId = generateEventId('rfc', params.id);
  pushEcommerceEvent(
    'remove_from_cart',
    { currency: 'BDT', value, items: [item] },
    buildMetaPayload([item], value, eventId),
  );
}

export function trackBeginCheckout(params: {
  items: GTMEcommerceItem[];
  value: number;
  coupon?: string;
  checkoutType?: 'kids_landing_direct' | 'cart_checkout';
}) {
  const eventId = generateEventId('ic');
  pushEcommerceEvent(
    'begin_checkout',
    {
      currency: 'BDT',
      value: Number(params.value) || 0,
      ...(params.coupon ? { coupon: params.coupon } : {}),
      items: params.items,
    },
    buildMetaPayload(params.items, params.value, eventId),
    { checkout_type: params.checkoutType || 'cart_checkout' },
  );
}

export function trackAddShippingInfo(params: {
  items: GTMEcommerceItem[];
  value: number;
  shippingTier: string;
  shippingCost: number;
}) {
  const eventId = generateEventId('asi');
  pushEcommerceEvent(
    'add_shipping_info',
    {
      currency: 'BDT',
      value: Number(params.value) || 0,
      shipping_tier: params.shippingTier,
      shipping: Number(params.shippingCost) || 0,
      items: params.items,
    },
    buildMetaPayload(params.items, params.value, eventId, {
      shipping_tier: params.shippingTier,
    }),
  );
}

/**
 * Fires deduplicated GTM `purchase` event once per orderId (maps directly to Meta Pixel `Purchase` + GA4 `purchase`).
 * Includes `event_id: purchase_<orderId>` for Browser Pixel + Conversions API (CAPI) deduplication
 * and normalized `user_data` for Meta Advanced Matching.
 */
export function trackPurchaseOnce(order: {
  orderId: string;
  total: number;
  subtotal?: number;
  shipping?: number;
  discount?: number;
  coupon?: string;
  paymentMethod?: string;
  items?: MetaPurchaseItem[];
  customer?: {
    name?: string;
    phone?: string;
    district?: string;
  };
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

  const gtmItems: GTMEcommerceItem[] = (order.items || []).map(item => {
    const productObj =
      typeof item.product === 'object' && item.product !== null
        ? item.product
        : null;
    const itemId =
      (typeof item.product === 'string' ? item.product : null) ||
      productObj?.slug ||
      (productObj?._id ? String(productObj._id) : null) ||
      item.sku ||
      item.title ||
      'unknown';
    const variantParts = [item.color, item.size].filter(
      v => v && v !== 'Default',
    );
    return {
      item_id: itemId,
      item_name: item.title || 'SHAZ Product',
      item_brand: 'SHAZ',
      item_category: item.category || productObj?.category || 'apparel',
      ...(variantParts.length > 0
        ? { item_variant: variantParts.join(' / ') }
        : {}),
      price: Number(item.unitPrice) || 0,
      quantity: Math.max(1, Number(item.quantity) || 1),
    };
  });

  const eventId = `purchase_${order.orderId}`;
  const totalValue = Number(order.total) || 0;
  const userData = buildUserData(order.customer);

  pushEcommerceEvent(
    'purchase',
    {
      transaction_id: order.orderId,
      currency: 'BDT',
      value: totalValue,
      shipping: Number(order.shipping) || 0,
      discount: Number(order.discount) || 0,
      ...(order.coupon ? { coupon: order.coupon } : {}),
      payment_type: order.paymentMethod || 'COD',
      items: gtmItems,
    },
    buildMetaPayload(gtmItems, totalValue, eventId, {
      order_id: order.orderId,
    }),
    {
      ...(userData ? { user_data: userData } : {}),
    },
  );

  try {
    sessionStorage.setItem(storageKey, '1');
  } catch {
    // Ignore storage error
  }
}

/**
 * Tracks WhatsApp & Direct Hotline Call clicks (critical for BD Meta Ad conversion & intent optimization).
 */
export function trackContactClick(params: {
  method: 'whatsapp' | 'phone';
  location: string;
  productName?: string;
  productId?: string;
  value?: number;
}) {
  if (typeof window === 'undefined') return;
  try {
    sendGTMEvent({
      event: 'contact_click',
      event_id: generateEventId('cnt'),
      contact_method: params.method,
      contact_location: params.location,
      order_source: getDetectedOrderSource(),
      ...(params.productName ? { content_name: params.productName } : {}),
      ...(params.productId ? { content_ids: [params.productId] } : {}),
      ...(typeof params.value === 'number'
        ? { value: params.value, currency: 'BDT' }
        : {}),
    });
  } catch {
    // Non-blocking analytics
  }
}

export function trackSearch(searchTerm: string, category?: string) {
  const clean = searchTerm.trim();
  if (typeof window === 'undefined' || !clean) return;
  try {
    sendGTMEvent({
      event: 'search',
      event_id: generateEventId('srch'),
      search_term: clean,
      ...(category ? { search_category: category } : {}),
      order_source: getDetectedOrderSource(),
    });
  } catch {
    // Non-blocking analytics
  }
}

export function trackLeadSubmission(params: {
  formName: string;
  name?: string;
  phone?: string;
  subject?: string;
}) {
  if (typeof window === 'undefined') return;
  try {
    const userData = buildUserData({ name: params.name, phone: params.phone });
    sendGTMEvent({
      event: 'generate_lead',
      event_id: generateEventId('lead'),
      form_name: params.formName,
      ...(params.subject ? { lead_subject: params.subject } : {}),
      order_source: getDetectedOrderSource(),
      ...(userData ? { user_data: userData } : {}),
    });
  } catch {
    // Non-blocking analytics
  }
}

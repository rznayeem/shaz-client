'use client';

// Re-export unified GTM + Meta Pixel dataLayer helpers for backwards compatibility
export {
  GTM_CONTAINER_ID,
  isValidObjectId,
  resolveOrderProductRef,
  captureOrderSourceFromUrl,
  getDetectedOrderSource,
  pushVirtualPageView,
  trackViewItem,
  trackAddToCart,
  trackRemoveFromCart,
  trackBeginCheckout,
  trackAddShippingInfo,
  trackPurchaseOnce,
  trackContactClick,
  trackSearch,
  trackLeadSubmission,
  type OrderSourceType,
  type GTMEcommerceItem,
  type GTMUserData,
  type MetaPurchaseItem,
} from './gtm';

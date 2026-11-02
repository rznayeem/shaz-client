export const OFFER_TIERS = [
  { minAmount: 5000, benefit: "Free Shipping", icon: "🚚" },
  { minAmount: 8000, benefit: "Free Shipping + Free Gift", icon: "🎁" },
];

export const SHIPPING_BASE_COST = 80;

export interface CalculationResult {
  subtotal: number;
  shippingCost: number;
  total: number;
  appliedTier: typeof OFFER_TIERS[0] | null;
}

export function calculateOrderTotals(
  items: { price: number; quantity: number }[],
  couponDiscount: number = 0
): CalculationResult {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const appliedTier = [...OFFER_TIERS]
    .reverse()
    .find((tier) => subtotal >= tier.minAmount) ?? null;

  const shippingCost = appliedTier ? 0 : SHIPPING_BASE_COST;
  const total = subtotal + shippingCost - couponDiscount;

  return {
    subtotal,
    shippingCost,
    total,
    appliedTier,
  };
}

export function getApplicableTier(subtotal: number) {
  return [...OFFER_TIERS]
    .reverse()
    .find((tier) => subtotal >= tier.minAmount) ?? null;
}

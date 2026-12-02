import type { ProductDeliveryRates } from '@/types/product';

export type DeliveryOption = {
  region: string;
  duration: string;
  cost: string;
};

/**
 * Generates delivery options dynamically based on product custom rates or global defaults
 */
export function getProductDeliveryOptions(
  deliveryRates?: ProductDeliveryRates | null,
): DeliveryOption[] {
  const isCustom = deliveryRates?.isCustom;
  const inside =
    isCustom && typeof deliveryRates.insideDhaka === 'number'
      ? deliveryRates.insideDhaka
      : 80;
  const sub =
    isCustom && typeof deliveryRates.subDhaka === 'number'
      ? deliveryRates.subDhaka
      : 100;
  const outside =
    isCustom && typeof deliveryRates.outsideDhaka === 'number'
      ? deliveryRates.outsideDhaka
      : 130;

  return [
    {
      region: 'Inside Dhaka',
      duration: '1-2 Business Days',
      cost: `TK. ${inside}`,
    },
    {
      region: 'Sub-Dhaka (Gazipur, Narayanganj)',
      duration: '2-3 Business Days',
      cost: `TK. ${sub}`,
    },
    {
      region: 'Outside Dhaka (All 61 Districts)',
      duration: '3-5 Business Days',
      cost: `TK. ${outside}`,
    },
    {
      region: 'Cash on Delivery (COD)',
      duration: 'Available Nationwide',
      cost: 'Free (No Advance Fee)',
    },
  ];
}

export const deliveryOptions: DeliveryOption[] = getProductDeliveryOptions(null);

export const deliveryNotes: string[] = [
  'Orders placed before 3:00 PM are dispatched on the same day.',
  'Nationwide doorstep delivery via Steadfast Courier & Pathao Logistics.',
  'Delivery charges are non-refundable.',
  'For bulk orders, please contact our support team at 01752-375728 for custom delivery arrangements.',
  'We currently deliver across all 64 districts of Bangladesh.',
];

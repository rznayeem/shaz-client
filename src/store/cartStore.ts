import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { OFFER_TIERS, getApplicableTier } from '@/lib/checkoutUtils';

import type { ProductDeliveryRates } from '@/types/product';

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  slug: string;
  color?: string;
  size?: string;
  maxStock?: number;
  deliveryRates?: ProductDeliveryRates;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem, openSidebar?: boolean) => void;
  removeItem: (productId: string, color?: string, size?: string) => void;
  updateQuantity: (
    productId: string,
    qty: number,
    color?: string,
    size?: string,
  ) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const matchItem = (
  i: CartItem,
  productId: string,
  color?: string,
  size?: string,
) => {
  if (i.productId !== productId) return false;
  if (color && (i.color || 'Default') !== color) return false;
  if (size && (i.size || 'Default') !== size) return false;
  return true;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item: CartItem, openSidebar: boolean = true) => {
        const itemColor = item.color || 'Default';
        const itemSize = item.size || 'Default';
        const maxStock = typeof item.maxStock === 'number' && item.maxStock >= 0 ? item.maxStock : Infinity;
        const existingIndex = get().items.findIndex(
          i =>
            i.productId === item.productId &&
            (i.color || 'Default') === itemColor &&
            (i.size || 'Default') === itemSize,
        );

        if (existingIndex > -1) {
          const updated = [...get().items];
          const newQty = Math.min(updated[existingIndex].quantity + item.quantity, maxStock);
          updated[existingIndex].quantity = newQty;
          if (typeof item.maxStock === 'number') {
            updated[existingIndex].maxStock = item.maxStock;
          }
          set({
            items: updated,
            ...(openSidebar ? { isOpen: true } : {}),
          });
        } else {
          const safeQty = Math.min(item.quantity, maxStock);
          set({
            items: [...get().items, { ...item, quantity: safeQty, color: itemColor, size: itemSize }],
            ...(openSidebar ? { isOpen: true } : {}),
          });
        }
      },

      removeItem: (productId: string, color?: string, size?: string) => {
        set({
          items: get().items.filter(i => !matchItem(i, productId, color, size)),
        });
      },

      updateQuantity: (
        productId: string,
        qty: number,
        color?: string,
        size?: string,
      ) => {
        if (qty <= 0) {
          get().removeItem(productId, color, size);
          return;
        }
        set({
          items: get().items.map(i => {
            if (matchItem(i, productId, color, size)) {
              const max = typeof i.maxStock === 'number' && i.maxStock >= 0 ? i.maxStock : Infinity;
              return { ...i, quantity: Math.min(qty, max) };
            }
            return i;
          }),
        });
      },

      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
    }),
    {
      name: 'shaz-cart-v2',
      partialize: state => ({ items: state.items }),
    },
  ),
);

// Computed helpers (non-reactive — call inside components)
export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function getCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export { OFFER_TIERS, getApplicableTier };

export function getNextTier(subtotal: number) {
  return OFFER_TIERS.find(tier => subtotal < tier.minAmount) ?? null;
}

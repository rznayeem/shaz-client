'use client';

import { useCartStore, getCartItemCount } from '@/store/cartStore';
import { ShoppingCart } from 'lucide-react';
import { useMobileNav } from './mobile-nav-context';

/** Small client island: cart button with live count badge and mobile nav coordination */
export function CartButton() {
  const { items, openCart } = useCartStore();
  const { closeAll } = useMobileNav();
  const cartCount = getCartItemCount(items);

  const handleClick = () => {
    closeAll();
    openCart();
  };

  return (
    <button
      onClick={handleClick}
      type="button"
      className="relative flex items-center justify-center w-10 h-10 text-gray-700 hover:text-black active:scale-95 transition-all cursor-pointer rounded-full hover:bg-gray-100/70"
      aria-label={`Cart with ${cartCount} items`}
    >
      <ShoppingCart size={22} />
      {cartCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#D4002A] text-[10px] font-bold text-white shadow-xs animate-in zoom-in-75 duration-150">
          {cartCount}
        </span>
      )}
    </button>
  );
}

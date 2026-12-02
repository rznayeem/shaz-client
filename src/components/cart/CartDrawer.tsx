'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button, buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  useCartStore,
  getCartSubtotal,
  getCartItemCount,
} from '@/store/cartStore';
import { trackRemoveFromCart } from '@/lib/gtm';

export function CartDrawer() {
  const router = useRouter();
  const { items, isOpen, closeCart, updateQuantity, removeItem } =
    useCartStore();

  const subtotal = getCartSubtotal(items);
  const totalCount = getCartItemCount(items);

  const handleCheckout = () => {
    closeCart();
    router.push('/checkout');
  };

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && closeCart()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col justify-between border-l bg-background shadow-2xl"
      >
        {/* Header */}
        <SheetHeader className="p-5 border-b bg-muted/20">
          <div className="flex items-center justify-between pr-6">
            <SheetTitle className="text-lg font-bold flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              <span>Shopping Cart</span>
              <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {totalCount} {totalCount === 1 ? 'item' : 'items'}
              </span>
            </SheetTitle>
          </div>

          {/* Delivery Rates Info Banner */}
          {items.length > 0 && (
            <div className="pt-2.5">
              <div className="text-[11px] text-muted-foreground flex items-center justify-between bg-muted/40 px-2.5 py-1.5 rounded-lg border border-border/40">
                <span className="flex items-center gap-1.5 font-medium text-foreground shrink-0">
                  <Truck className="h-3.5 w-3.5 text-[#54231F]" />
                  Delivery:
                </span>
                <span className="truncate ml-1">
                  Inside: <strong>৳80</strong> &bull; Sub: <strong>৳100</strong> &bull; Outside: <strong>৳130</strong>
                </span>
              </div>
            </div>
          )}
        </SheetHeader>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 divide-y">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="h-20 w-20 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
                <ShoppingBag className="h-10 w-10 stroke-[1.5]" />
              </div>
              <div className="space-y-1 max-w-xs">
                <p className="text-base font-semibold text-foreground">
                  Your cart is empty
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Looks like you haven&apos;t added any items yet. Explore our
                  new arrivals and essentials!
                </p>
              </div>
              <Button
                onClick={() => {
                  closeCart();
                  router.push('/shop');
                }}
                className="rounded-full text-xs font-semibold px-6 shadow-sm"
              >
                Browse Shop
              </Button>
            </div>
          ) : (
            items.map((item, idx) => (
              <div key={`${item.productId}-${item.color}-${item.size}-${idx}`} className="py-4 first:pt-0 last:pb-0 flex gap-3.5">
                {/* Thumbnail */}
                <div className="w-18 h-22 rounded-lg border bg-muted shrink-0 overflow-hidden relative">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                      No Image
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="text-xs font-semibold text-foreground hover:underline line-clamp-2 leading-tight"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => {
                          trackRemoveFromCart({
                            id: item.slug || item.productId,
                            name: item.name,
                            variant: [item.color, item.size].filter(Boolean).join(' / ') || undefined,
                            price: item.price,
                            quantity: item.quantity,
                          });
                          removeItem(item.productId, item.color, item.size);
                        }}
                        className="text-muted-foreground hover:text-destructive p-1 rounded transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Variant Pills */}
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-muted-foreground">
                      {item.size && item.size !== 'Default' && (
                        <span className="px-1.5 py-0.5 rounded bg-muted font-medium">
                          Size: {item.size}
                        </span>
                      )}
                      {item.color && item.color !== 'Default' && (
                        <span className="px-1.5 py-0.5 rounded bg-muted font-medium">
                          Color: {item.color}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity & Price */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border rounded-md bg-muted/20">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.quantity - 1,
                            item.color,
                            item.size,
                          )
                        }
                        className="h-7 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                        title="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={typeof item.maxStock === 'number' && item.quantity >= item.maxStock}
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.quantity + 1,
                            item.color,
                            item.size,
                          )
                        }
                        className="h-7 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title={typeof item.maxStock === 'number' && item.quantity >= item.maxStock ? `Maximum stock reached (${item.maxStock})` : "Increase quantity"}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-bold text-foreground">
                        Tk {item.price * item.quantity}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[10px] text-muted-foreground">
                          Tk {item.price} each
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Actions */}
        {items.length > 0 && (
          <div className="p-5 border-t bg-muted/20 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-foreground font-bold text-sm">
                  Tk {subtotal}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                <span>Delivery Charge</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Button
                onClick={handleCheckout}
                size="lg"
                className="w-full text-xs font-semibold uppercase tracking-wider rounded-full shadow-md"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>

              <button
                type="button"
                onClick={closeCart}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors py-1 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground pt-1">
              <ShieldCheck className="h-3 w-3 text-emerald-600" />
              <span>Guaranteed safe checkout with Cash on Delivery nationwide</span>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

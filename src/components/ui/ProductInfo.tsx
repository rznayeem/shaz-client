'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Clock, RotateCcw, Minus, Plus, AlertCircle, Ruler, Truck } from 'lucide-react';
import type { ProductDetail } from '@/types/productDetail';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';
import SizeGuideModal from './SizeGuideModal';
import { normalizeSizeChart } from '@/lib/sizeChart';
import { trackViewItem, trackAddToCart } from '@/lib/gtm';

interface Props {
  product: ProductDetail;
}

const ProductInfo: React.FC<Props> = ({ product }) => {
  const router = useRouter();
  const { addItem } = useCartStore();
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.indexOf('M') !== -1 ? product.sizes.indexOf('M') : 0,
  );
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const normalizedChart = normalizeSizeChart(product.sizeChart, product.title);

  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const activeColorName = product.colors?.[selectedColor]?.name || 'Standard';
  const activeSizeName = product.sizes?.[selectedSize] || (product.sizes?.[0] || 'Free Size (40×80)');

  // Authoritative stock lookup for a given color & size
  const getVariantStock = (colorName: string, sizeName: string) => {
    if (!hasVariants) return product.stock ?? 0;
    const match = product.variants?.find(
      v =>
        v.color.trim().toLowerCase() === colorName.trim().toLowerCase() &&
        v.size.trim().toLowerCase() === sizeName.trim().toLowerCase(),
    );
    return match ? match.stock : 0;
  };

  const getSizeStock = (sizeName: string) => getVariantStock(activeColorName, sizeName);

  const currentVariantStock = getSizeStock(activeSizeName);
  const isOutOfStock = currentVariantStock <= 0;
  const isLowStock = currentVariantStock > 0 && currentVariantStock <= (product.lowStockThreshold ?? 5);
  const effectiveQuantity = currentVariantStock > 0 ? Math.min(quantity, currentVariantStock) : 1;

  // Check which other colors have this exact size in stock
  const availableColorsForActiveSize = (product.colors || [])
    .filter(c => {
      if (c.name.trim().toLowerCase() === activeColorName.trim().toLowerCase()) return false;
      const match = product.variants?.find(
        v =>
          v.color.trim().toLowerCase() === c.name.trim().toLowerCase() &&
          v.size.trim().toLowerCase() === activeSizeName.trim().toLowerCase() &&
          v.stock > 0,
      );
      return Boolean(match);
    })
    .map(c => c.name);

  // Check which other sizes are in stock for currently active color
  const availableSizesForActiveColor = (product.sizes || []).filter(sz => {
    if (sz.trim().toLowerCase() === activeSizeName.trim().toLowerCase()) return false;
    return getSizeStock(sz) > 0;
  });

  // Check if a color is completely sold out across all sizes
  const isColorSoldOut = (colorName: string) => {
    if (!hasVariants) return (product.stock || 0) <= 0;
    const colorVariants = product.variants?.filter(
      v => v.color.trim().toLowerCase() === colorName.trim().toLowerCase(),
    );
    if (!colorVariants || colorVariants.length === 0) return false;
    return colorVariants.every(v => v.stock <= 0);
  };

  // Track GTM view_item (maps to Meta ViewContent + GA4 view_item)
  useEffect(() => {
    trackViewItem({
      id: product.slug || product.sku || product._id || product.title,
      name: product.title,
      category: product.category || 'apparel',
      price: product.price,
    });
  }, [product._id, product.category, product.price, product.sku, product.slug, product.title]);

  const clampQuantityForStock = (nextStock: number) => {
    setQuantity(prev => {
      if (nextStock <= 0) return 1;
      return Math.min(prev, nextStock);
    });
  };

  const handleSizeChange = (newSizeIdx: number) => {
    setSelectedSize(newSizeIdx);
    const nextSizeName = product.sizes?.[newSizeIdx] || activeSizeName;
    clampQuantityForStock(getVariantStock(activeColorName, nextSizeName));
  };

  const handleColorChange = (newColorIdx: number) => {
    setSelectedColor(newColorIdx);
    const newColorName = product.colors?.[newColorIdx]?.name || '';
    let targetSizeName = activeSizeName;

    if (hasVariants && product.sizes?.length) {
      const currentSizeHasStock = getVariantStock(newColorName, activeSizeName) > 0;

      // If out of stock, auto-switch to first size with available stock for this color
      if (!currentSizeHasStock) {
        const firstAvailable = product.sizes.findIndex(
          sz => getVariantStock(newColorName, sz) > 0,
        );
        if (firstAvailable !== -1) {
          setSelectedSize(firstAvailable);
          targetSizeName = product.sizes[firstAvailable];
        }
      }
    }

    clampQuantityForStock(getVariantStock(newColorName, targetSizeName));
  };

  const handleDecrement = () => {
    if (effectiveQuantity > 1) setQuantity(effectiveQuantity - 1);
  };

  const handleIncrement = () => {
    if (effectiveQuantity < currentVariantStock) setQuantity(effectiveQuantity + 1);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error(`"${activeColorName} / ${activeSizeName}" is currently out of stock`);
      return;
    }
    addItem(
      {
        productId: product._id || product.id || product.slug,
        name: product.title,
        price: product.price,
        image: product.images?.[0] || product.image || '',
        slug: product.slug,
        color: activeColorName,
        size: activeSizeName,
        quantity: effectiveQuantity,
        maxStock: currentVariantStock,
        deliveryRates: product.deliveryRates,
      },
      true,
    );
    trackAddToCart({
      id: product.slug || product.sku || product._id || product.title,
      name: product.title,
      category: product.category || 'apparel',
      variant: `${activeColorName} / ${activeSizeName}`,
      price: product.price,
      quantity: effectiveQuantity,
    });
    toast.success(`Added ${effectiveQuantity} × ${product.title} (${activeColorName}/${activeSizeName}) to bag`);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) {
      toast.error(`"${activeColorName} / ${activeSizeName}" is currently out of stock`);
      return;
    }
    addItem(
      {
        productId: product._id || product.id || product.slug,
        name: product.title,
        price: product.price,
        image: product.images?.[0] || product.image || '',
        slug: product.slug,
        color: activeColorName,
        size: activeSizeName,
        quantity: effectiveQuantity,
        maxStock: currentVariantStock,
        deliveryRates: product.deliveryRates,
      },
      false,
    );
    trackAddToCart({
      id: product.slug || product.sku || product._id || product.title,
      name: product.title,
      category: product.category || 'apparel',
      variant: `${activeColorName} / ${activeSizeName}`,
      price: product.price,
      quantity: effectiveQuantity,
    });
    router.push('/checkout');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Product Title */}
      <h1 className="text-[22px] xs:text-[25px] sm:text-[28px] md:text-[30px] font-semibold leading-tight md:leading-12 text-foreground">
        {product.title}
      </h1>

      {/* Rating */}
      <div className="flex items-center gap-1.5 mt-2">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={14}
              className={
                i < Math.floor(product.rating || 5)
                  ? 'fill-[#F5A623] text-[#F5A623]'
                  : 'fill-gray-200 text-gray-200'
              }
            />
          ))}
        </div>
        <span className="text-[12px] sm:text-[13px] text-paragraph">
          {product.rating || 5} ({product.reviewCount || 1} review)
        </span>
      </div>

      {/* Pricing */}
      <div className="flex items-baseline flex-wrap gap-2.5 sm:gap-3 mt-3 sm:mt-4">
        <span className="text-[24px] sm:text-[28px] md:text-[30px] font-semibold leading-none text-foreground">
          TK.{' '}
          {product.price.toLocaleString('en-IN', {
            minimumFractionDigits: 0,
          })}
        </span>
        {product.originalPrice && (
          <span className="text-[14px] sm:text-[16px] text-paragraph line-through">
            TK.{' '}
            {product.originalPrice.toLocaleString('en-IN', {
              minimumFractionDigits: 0,
            })}
          </span>
        )}
        {product.discount && (
          <span className="text-[11px] sm:text-[12px] font-medium text-white bg-[#E53935] px-2 py-0.5 rounded-sm">
            {product.discount}
          </span>
        )}
      </div>

      {/* Divider */}
      <hr className="border-[#E5E5E5] my-5 sm:my-8" />

      {/* Color Selection */}
      {product.colors && product.colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-foreground uppercase tracking-wider">
              COLOR:
            </span>
            <span className="text-[13px] font-medium text-foreground uppercase tracking-wider">
              {product.colors[selectedColor]?.name || ''}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-3">
            {product.colors.map((color, index) => {
              const soldOut = isColorSoldOut(color.name);
              const isSelected = selectedColor === index;
              return (
                <button
                  key={color.name || index}
                  onClick={() => handleColorChange(index)}
                  className={`relative w-8 h-8 rounded-full transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-offset-2 ring-foreground'
                      : soldOut
                        ? 'opacity-60 ring-1 ring-border'
                        : 'hover:ring-1 hover:ring-offset-1 hover:ring-foreground/50'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  aria-label={`Select color ${color.name}${soldOut ? ' (Sold out)' : ''}`}
                  title={`${color.name}${soldOut ? ' - Sold out in all sizes' : ''}`}
                >
                  {soldOut && (
                    <span
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <span className="w-full h-0.5 bg-white/90 -rotate-45 shadow-xs" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Selection */}
      {product.sizes && product.sizes.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-medium text-foreground uppercase tracking-wider">
                SIZE: <span className="font-semibold">{activeSizeName}</span>
              </span>
              {normalizedChart && (
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer group"
                >
                  <Ruler size={13} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="underline underline-offset-4 decoration-border group-hover:decoration-foreground">
                    Size Guide
                  </span>
                </button>
              )}
            </div>
            {isOutOfStock ? (
              <span className="text-[12px] font-semibold text-destructive uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-destructive inline-block" />
                OUT OF STOCK
              </span>
            ) : isLowStock ? (
              <span className="text-[12px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block animate-pulse" />
                ONLY {currentVariantStock} LEFT IN STOCK
              </span>
            ) : (
              <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">
                {currentVariantStock} PIECES IN STOCK
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mt-3">
            {product.sizes.map((size, index) => {
              const szStock = getSizeStock(size);
              const szOutOfStock = hasVariants && szStock <= 0;
              const isSelected = selectedSize === index;

              return (
                <button
                  key={size}
                  onClick={() => handleSizeChange(index)}
                  className={`relative min-w-9 h-9 sm:min-w-10 sm:h-10 px-2.5 sm:px-3 rounded-full text-xs sm:text-[13px] font-medium flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-foreground text-white shadow-xs'
                      : szOutOfStock
                        ? 'border border-dashed border-gray-300 text-gray-400 bg-gray-50/50 hover:border-gray-400'
                        : 'border border-[#D9D9D9] text-foreground hover:border-foreground'
                  }`}
                  aria-label={`Select size ${size}${szOutOfStock ? ' (Out of stock)' : ''}`}
                >
                  <span>{size}</span>
                  {szOutOfStock && (
                    <span
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <span className="w-full h-px bg-gray-400 -rotate-25 transform" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Variant Stock Alert & Recommendation Box */}
      {isOutOfStock ? (
        <div className="mt-4 sm:mt-5 p-3.5 sm:p-4 rounded-xl border border-destructive/25 bg-destructive/5 space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-destructive font-semibold text-xs tracking-wider uppercase">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{activeColorName} / Size {activeSizeName} is Currently Out of Stock</span>
          </div>
          {availableColorsForActiveSize.length > 0 ? (
            <p className="text-xs text-muted-foreground leading-relaxed">
              Size <span className="font-semibold text-foreground">{activeSizeName}</span> is currently in stock in other colors:{' '}
              {availableColorsForActiveSize.map(cName => {
                const cIdx = product.colors.findIndex(col => col.name === cName);
                return (
                  <button
                    key={cName}
                    type="button"
                    onClick={() => {
                      if (cIdx !== -1) handleColorChange(cIdx);
                    }}
                    className="inline-flex items-center font-semibold text-foreground underline underline-offset-2 hover:text-primary transition-colors cursor-pointer mr-2.5"
                  >
                    Switch to {cName} →
                  </button>
                );
              })}
            </p>
          ) : availableSizesForActiveColor.length > 0 ? (
            <p className="text-xs text-muted-foreground leading-relaxed">
              Looking for <span className="font-semibold text-foreground">{activeColorName}</span>? In-stock sizes:{' '}
              {availableSizesForActiveColor.map(sz => {
                const sIdx = product.sizes.indexOf(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      if (sIdx !== -1) handleSizeChange(sIdx);
                    }}
                    className="inline-flex items-center font-semibold text-foreground underline underline-offset-2 hover:text-primary transition-colors cursor-pointer mr-2.5"
                  >
                    Size {sz} →
                  </button>
                );
              })}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              This variant combination is temporarily unavailable. Please check other items or contact our support team.
            </p>
          )}
        </div>
      ) : isLowStock ? (
        <div className="mt-4 p-3 rounded-lg border border-amber-300/40 bg-amber-50/50 dark:bg-amber-950/20 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
          <span>
            Hurry! Only <strong>{currentVariantStock} items</strong> left in stock for <strong>{activeColorName} / {activeSizeName}</strong>.
          </span>
        </div>
      ) : null}

      {/* Quantity + Add to Cart */}
      <div className="flex items-center gap-2.5 sm:gap-4 mt-6 sm:mt-8">
        {/* Quantity Selector */}
        <div className={`flex items-center justify-between border border-[#D9D9D9] rounded-full w-28 xs:w-34 sm:w-45 shrink-0 ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}>
          <button
            onClick={handleDecrement}
            disabled={effectiveQuantity <= 1 || isOutOfStock}
            className="w-8 h-10 xs:w-10 xs:h-11 sm:w-12 sm:h-12 flex items-center justify-center text-foreground disabled:text-gray-300 transition-colors cursor-pointer"
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>
          <span className="w-6 xs:w-8 text-center text-xs xs:text-sm sm:text-[15px] font-medium text-foreground">
            {effectiveQuantity}
          </span>
          <button
            onClick={handleIncrement}
            disabled={effectiveQuantity >= currentVariantStock || isOutOfStock}
            className="w-8 h-10 xs:w-10 xs:h-11 sm:w-12 sm:h-12 flex items-center justify-center text-foreground disabled:text-gray-300 transition-colors cursor-pointer"
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 h-10 xs:h-11 sm:h-12 px-3 sm:px-4 bg-foreground text-white text-[12px] xs:text-[13px] sm:text-[14px] font-medium uppercase tracking-wider rounded-full hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer truncate"
        >
          {isOutOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
        </button>
      </div>

      {/* Buy Now Button */}
      <button
        onClick={handleBuyNow}
        disabled={isOutOfStock}
        className="mt-2.5 sm:mt-3 w-full h-12 sm:h-14 bg-[#54231F] text-white text-[13px] sm:text-[14px] font-medium uppercase tracking-wider rounded-full hover:bg-[#3D1815] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isOutOfStock ? (
          'OUT OF STOCK'
        ) : (
          <>
            BUY NOW &nbsp;- &nbsp;TK.{' '}
            {(product.price * quantity).toLocaleString('en-IN', {
              minimumFractionDigits: 0,
            })}
          </>
        )}
      </button>

      {/* Delivery Info */}
      <div className="flex flex-col gap-2.5 sm:gap-3 mt-5 sm:mt-6 p-3.5 sm:p-4 rounded-xl bg-muted/30 border border-border/50">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[#54231F] shrink-0" />
          <p className="text-[13px] sm:text-[14px] text-foreground leading-normal">
            Estimated Delivery:{' '}
            <span className="font-semibold">{product.estimatedDelivery}</span>
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Truck size={16} className="text-[#54231F] shrink-0 mt-0.5" />
          <p className="text-[13px] sm:text-[14px] text-foreground leading-normal">
            Delivery Charge:{' '}
            {product.deliveryRates?.isCustom ? (
              <span className="font-medium">
                Inside Dhaka: <strong className="text-foreground">৳{product.deliveryRates.insideDhaka ?? 80}</strong> &bull; Sub-Dhaka: <strong className="text-foreground">৳{product.deliveryRates.subDhaka ?? 100}</strong> &bull; Outside Dhaka: <strong className="text-foreground">৳{product.deliveryRates.outsideDhaka ?? 130}</strong>
              </span>
            ) : (
              <span className="font-medium">
                Inside Dhaka: <strong className="text-foreground">৳80</strong> &bull; Sub-Dhaka: <strong className="text-foreground">৳100</strong> &bull; Outside Dhaka: <strong className="text-foreground">৳130</strong>
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw size={16} className="text-[#54231F] shrink-0" />
          <p className="text-[13px] sm:text-[14px] text-foreground leading-normal">
            Return within{' '}
            <span className="font-semibold">{product.returnDays} Days</span> of
            purchase.
          </p>
        </div>
      </div>

      {/* Size Guide Interactive Modal */}
      {normalizedChart && (
        <SizeGuideModal
          isOpen={isSizeGuideOpen}
          onClose={() => setIsSizeGuideOpen(false)}
          chart={normalizedChart}
          selectedSize={activeSizeName}
          onSelectSize={sz => {
            const idx = product.sizes?.indexOf(sz);
            if (idx !== undefined && idx !== -1) {
              setSelectedSize(idx);
            }
          }}
          availableSizes={product.sizes}
        />
      )}
    </div>
  );
};

export default ProductInfo;

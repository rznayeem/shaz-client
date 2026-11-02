'use client';
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types/product';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';

const ProductCard: React.FC<Product> = ({
  _id,
  id,
  slug,
  title,
  price,
  originalPrice,
  discount,
  image,
  stock,
  variants,
}) => {
  const { addItem } = useCartStore();
  const isOutOfStock = typeof stock === 'number' && stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      toast.error(`"${title}" is currently out of stock`);
      return;
    }

    const firstInStockVariant = variants?.find(v => v.stock > 0);
    const itemColor = firstInStockVariant?.color || 'Ivory Paisley';
    const itemSize = firstInStockVariant?.size || 'Free Size (40×80)';
    const maxStock = firstInStockVariant ? firstInStockVariant.stock : (stock ?? 99);

    addItem(
      {
        productId: _id || id || slug,
        name: title,
        price,
        image,
        slug,
        color: itemColor,
        size: itemSize,
        quantity: 1,
        maxStock,
      },
      true,
    );
    toast.success(`Added "${title}" to bag`);
  };

  return (
    <Link
      href={`/product/${slug}`}
      prefetch={true}
      className="flex flex-col gap-2.5 sm:gap-4 group/card"
    >
      {/* Image Container */}
      <div className="relative w-full aspect-3/4 sm:aspect-auto sm:h-95 rounded-[10px] overflow-hidden bg-gray-100">
        <Image
          src={image}
          alt={title}
          fill
          className={`object-cover transition-transform duration-500 group-hover/card:scale-105 ${isOutOfStock ? 'grayscale-40 opacity-85' : ''}`}
          sizes="(max-width: 640px) 70vw, (max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
        />
        {/* Discount Badge */}
        {discount && !isOutOfStock && (
          <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 bg-white/90 backdrop-blur-sm px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium text-gray-900 z-10 shadow-sm">
            {discount}
          </div>
        )}
        {/* Out of Stock Badge */}
        {isOutOfStock && (
          <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 bg-black/80 backdrop-blur-sm px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold text-white z-10 shadow-sm tracking-wider uppercase">
            Out of Stock
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex flex-col gap-0.5 sm:gap-1">
          <h3 className="text-[13px] sm:text-[16px] font-normal leading-[140%] sm:leading-[148%] text-gray-900 line-clamp-2">
            {title}
          </h3>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[13px] sm:text-[16px] font-medium text-gray-900">
              TK.{' '}
              {price.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            {originalPrice && (
              <span className="text-[11px] sm:text-[14px] text-gray-400 line-through">
                TK. {originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>

        {/* Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-colors shadow-sm ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-[#54231F] hover:bg-[#3D1815] text-white cursor-pointer'
          }`}
          aria-label={isOutOfStock ? "Out of stock" : "Add to cart"}
          title={isOutOfStock ? "Out of stock" : "Add to cart"}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4 sm:w-[19px] sm:h-[17px]"
            viewBox="0 0 19 17"
            fill="none"
          >
            <path
              d="M0.75 0.75H3.66667L5.63197 9.45208C5.80358 10.2119 6.47832 10.75 7.25733 10.75H14.4131C15.1943 10.75 15.8706 10.2074 16.04 9.44492L17.4167 3.25H4.5M8.25 14.9167C8.25 15.3769 7.87692 15.75 7.41667 15.75C6.95643 15.75 6.58333 15.3769 6.58333 14.9167C6.58333 14.4564 6.95643 14.0833 7.41667 14.0833C7.87692 14.0833 8.25 14.4564 8.25 14.9167ZM14.9167 14.9167C14.9167 15.3769 14.5436 15.75 14.0833 15.75C13.6231 15.75 13.25 15.3769 13.25 14.9167C13.25 14.4564 13.6231 14.0833 14.0833 14.0833C14.5436 14.0833 14.9167 14.4564 14.9167 14.9167Z"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;

import React from 'react';
import Link from 'next/link';
import Container from '@/components/global/Container';
import ProductCarousel from '@/components/ui/ProductCarousel';
import type { Product } from '@/types/product';

interface Props {
  title: string;
  viewAllHref: string;
  products: Product[];
}

const ProductCarouselSection: React.FC<Props> = ({
  title,
  viewAllHref,
  products,
}) => {
  return (
    <Container>
      {/* Header */}
      <div className="flex items-end justify-between border-b border-[#D9D9D9] mb-6 sm:mb-8">
        <h2 className="text-[18px] sm:text-[22px] md:text-[28px] font-medium leading-normal text-gray-900 uppercase border-b-2 border-black pb-1.5 sm:pb-2 -mb-px">
          {title}
        </h2>
        <Link
          href={viewAllHref}
          className="text-[13px] sm:text-[14px] md:text-[16px] font-medium text-gray-600 hover:text-gray-900 transition-colors uppercase pb-1.5 sm:pb-2 shrink-0"
        >
          VIEW ALL
        </Link>
      </div>

      {/* Carousel */}
      <ProductCarousel products={products} />
    </Container>
  );
};

export default ProductCarouselSection;

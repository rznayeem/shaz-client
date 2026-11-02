import ProductCarouselSection from '@/components/global/ProductCarouselSection';
import { getBestSellerProducts } from '@/data/productData';

const BestSellers = async () => {
  const products = await getBestSellerProducts();

  return (
    <section className="pb-10 sm:pb-14 lg:pb-section">
      <ProductCarouselSection
        title="BEST SELLERS"
        viewAllHref="/shop/best-seller"
        products={products}
      />
    </section>
  );
};

export default BestSellers;

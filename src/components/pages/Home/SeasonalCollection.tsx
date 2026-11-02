import ProductCarouselSection from '@/components/global/ProductCarouselSection';
import { getSeasonalCollectionProducts } from '@/data/productData';

const SeasonalCollection = async () => {
  const products = await getSeasonalCollectionProducts();

  return (
    <section className="pb-10 sm:pb-14 lg:pb-section">
      <ProductCarouselSection
        title="SEASONAL COLLECTION"
        viewAllHref="/shop/seasonal"
        products={products}
      />
    </section>
  );
};

export default SeasonalCollection;

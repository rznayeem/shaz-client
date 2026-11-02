import ProductCarouselSection from '@/components/global/ProductCarouselSection';
import { getNewArrivalProducts } from '@/data/productData';

const NewArrival = async () => {
  const products = await getNewArrivalProducts();

  return (
    <section className="py-10 sm:py-14 lg:py-section">
      <ProductCarouselSection
        title="NEW ARRIVAL"
        viewAllHref="/shop/new-arrival"
        products={products}
      />
    </section>
  );
};

export default NewArrival;

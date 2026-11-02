import Container from '@/components/global/Container';
import ShopByCategoryTabs from './ShopByCategoryTabs';
import { getCategoriesData } from '@/data/categoryData';

export default async function ShopByCategory() {
  const { tabs, categories } = await getCategoriesData();

  return (
    <section className="">
      <Container>
        <div className="text-center mb-6 md:mb-10">
          <h2 className="text-[22px] sm:text-[28px] md:text-4xl font-semibold uppercase tracking-tight text-black">
            Shop By Category
          </h2>
        </div>
        <ShopByCategoryTabs tabs={tabs} categories={categories} />
      </Container>
    </section>
  );
}

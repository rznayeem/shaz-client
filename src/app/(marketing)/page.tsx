import Hero from '@/components/pages/Home/Hero';
import Features from '@/components/pages/Home/Features';
import ShopByCategory from '@/components/pages/Home/ShopByCategory';
import NewArrival from '@/components/pages/Home/NewArrival';
import BestSellers from '@/components/pages/Home/BestSellers';
import SpecialOffers from '@/components/pages/Home/SpecialOffers';
import SeasonalCollection from '@/components/pages/Home/SeasonalCollection';
import Testimonials from '@/components/pages/Home/Testimonials';
import { getHeroConfigAction } from '@/actions/heroActions';

// Enables Next.js static prerendering & Incremental Static Regeneration (1 hour)
export const revalidate = 3600;

async function HomePage() {
  const { data: heroConfig } = await getHeroConfigAction();

  return (
    <div>
      <Hero config={heroConfig} />
      <Features />
      <ShopByCategory />
      <NewArrival />
      <BestSellers />
      <SpecialOffers />
      <SeasonalCollection />
      <Testimonials />
    </div>
  );
}

export default HomePage;

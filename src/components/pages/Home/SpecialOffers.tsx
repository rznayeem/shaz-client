import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/global/Container';
import { IMAGES } from '@/constant/IMAGES';

const SpecialOffers = () => {
  return (
    <section className="pb-10 sm:pb-14 lg:pb-section">
      <Container>
        <div className="flex flex-col lg:flex-row items-center gap-8 sm:gap-10 lg:gap-16">
          {/* Left Content */}
          <div className="w-full lg:max-w-md flex flex-col">
            <span className="text-xs sm:text-[14px] font-medium leading-normal uppercase text-[#54231F]">
              SPECIAL OFFERS
            </span>

            <h2 className="mt-3 sm:mt-4 text-[26px] sm:text-[32px] lg:text-[36px] font-semibold leading-[120%] uppercase text-foreground">
              ROYAL KASHMIRI
              <br className="hidden sm:inline" />{' '}
              WINTER EDITION.
            </h2>

            <p className="mt-2.5 sm:mt-3 text-[14px] sm:text-[16px] font-normal leading-[148%] text-paragraph">
              Discover exclusive savings on our 100% pure Kashmiri
              <br className="hidden sm:inline" />{' '}
              paisley border shawls and heritage winter wraps.
            </p>

            <p className="mt-5 sm:mt-8 text-[24px] sm:text-[28px] lg:text-[30px] font-medium leading-[148%] text-foreground">
              Up to 25% OFF
            </p>

            <p className="mt-1.5 sm:mt-2 text-[14px] sm:text-[16px] font-normal leading-[148%] text-paragraph">
              Shop now and wrap yourself in timeless luxury
              <br className="hidden sm:inline" />{' '}
              before the seasonal offer ends.
            </p>

            <Link
              href="/shop/special-offers"
              className="mt-6 sm:mt-10 inline-flex items-center gap-2 bg-[#54231F] hover:bg-[#3D1815] text-white text-[13px] sm:text-[14px] font-medium uppercase px-5 sm:px-6 py-2.5 sm:py-3 rounded-sm w-fit transition-colors"
            >
              SHOP OFFERS
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Right Image */}
          <div className="w-full lg:flex-1">
            <div className="relative w-full aspect-877/433 rounded-[10px] overflow-hidden">
              <Image
                src={IMAGES.special_offer_banner}
                alt="SHAZ Special Offers - Pure Kashmiri Shawls"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default SpecialOffers;

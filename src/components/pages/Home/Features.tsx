import Container from '@/components/global/Container';
import { RefreshCcw, Headset, Truck, ShieldCheck } from 'lucide-react';

const features = [
  {
    icon: RefreshCcw,
    title: 'EASY RETURNS',
    description: 'Risk-free shopping with easy returns.',
  },
  {
    icon: Headset,
    title: 'SUPPORT 24/7',
    description: '24/7 support, always here just for you.',
  },
  {
    icon: Truck,
    title: 'FREE SHIPPING',
    description: 'No extra costs, just the price you see.',
  },
  {
    icon: ShieldCheck,
    title: 'SECURE PAYMENT',
    description: 'Top-level security protects your transactions.',
  },
];

export default function Features() {
  return (
    <section className="py-10 sm:py-14 lg:py-section">
      <Container>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-6 justify-items-center">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center max-w-62.5 px-2"
            >
              <div className="mb-3 sm:mb-5 flex items-center justify-center">
                <feature.icon
                  className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-black"
                  strokeWidth={1.5}
                />
              </div>
              <h3 className="text-[13px] sm:text-[16px] md:text-[20px] font-medium leading-normal text-black mb-1 sm:mb-2 uppercase">
                {feature.title}
              </h3>
              <p className="text-[12px] sm:text-[14px] md:text-[16px] text-[#909090] font-medium leading-snug sm:leading-normal">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

import Container from '@/components/global/Container';
import TestimonialCarousel from '@/components/ui/TestimonialCarousel';
import { testimonials } from '@/data/testimonialData';

const Testimonials = () => {
  return (
    <section className="pb-10 sm:pb-14 lg:pb-section">
      <Container>
        <TestimonialCarousel testimonials={testimonials} />
      </Container>
    </section>
  );
};

export default Testimonials;

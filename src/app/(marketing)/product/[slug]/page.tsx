import { notFound } from 'next/navigation';
import Container from '@/components/global/Container';
import ProductImageGallery from '@/components/ui/ProductImageGallery';
import ProductInfo from '@/components/ui/ProductInfo';
import ProductDetailTabs from '@/components/ui/ProductDetailTabs';
import ProductCarouselSection from '@/components/global/ProductCarouselSection';
import KidsProductLandingPage from '@/components/pages/Product/KidsProductLandingPage';
import {
  getProductBySlugAction,
  getRelatedProductsAction,
  getRecommendedProductsAction,
  getProductsAction,
} from '@/actions/productActions';
import {
  getProductReviewsAction,
  getReviewSummaryAction,
} from '@/actions/reviewActions';
import { deliveryNotes, getProductDeliveryOptions } from '@/data/deliveryData';

// Allows dynamic on-demand rendering of newly created products from the dashboard
export const dynamicParams = true;

// Enables Incremental Static Regeneration (1 hour)
export const revalidate = 3600;

// Pre-render static pages for catalog products at build/cache time
export async function generateStaticParams() {
  try {
    const { data: products = [] } = await getProductsAction({ limit: 100 });
    return products
      .filter((p: any) => Boolean(p?.slug))
      .map((p: any) => ({ slug: String(p.slug) }));
  } catch (error) {
    console.error('Failed to generate static params for products:', error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: product } = await getProductBySlugAction(slug);

  if (!product) {
    return { title: 'Product Not Found | SHAZ' };
  }

  const description = `Buy ${product.title} at ৳${product.price.toLocaleString()}. ${product.estimatedDelivery}. Cash on Delivery across Bangladesh.`;
  const ogImages = product.image
    ? [{ url: product.image, alt: product.title }]
    : undefined;

  return {
    title: `${product.title} | SHAZ`,
    description,
    openGraph: {
      title: `${product.title} | SHAZ`,
      description,
      type: 'website',
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} | SHAZ`,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

// ─── Page Component (Server) ───────────────────────────────────
export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Direct parallel fetch from database — enterprise pattern
  const [productRes, relatedRes, recommendedRes, reviewsRes, summaryRes] =
    await Promise.all([
      getProductBySlugAction(slug),
      getRelatedProductsAction(slug, 8),
      getRecommendedProductsAction(slug, 8),
      getProductReviewsAction(slug),
      getReviewSummaryAction(slug),
    ]);

  const product = productRes.data;
  if (!product) {
    notFound();
  }

  const relatedProducts = relatedRes.data || [];
  const recommendedProducts = recommendedRes.data || [];
  const productReviews = reviewsRes.data || [];
  const reviewSummary = summaryRes.data || null;

  // Render dedicated Bangla-Vibe Kids Landing Page for Kids clothing products
  const isKidsLandingProduct =
    product.gender?.toLowerCase() === 'kids' ||
    product.category?.toLowerCase().startsWith('kids') ||
    product.tags?.includes('kids-landing');

  if (isKidsLandingProduct) {
    return (
      <KidsProductLandingPage
        product={product}
        relatedProducts={
          relatedProducts.length > 0 ? relatedProducts : recommendedProducts
        }
      />
    );
  }

  return (
    <>
      <section className="pt-37 pb-section">
        <Container>
          {/* Product Hero: Gallery + Info */}
          <div className="flex flex-col lg:flex-row gap-8 sm:gap-10 lg:gap-16">
            {/* Left: Image Gallery */}
            <ProductImageGallery
              images={Array.from(
                new Set(
                  [product.image, ...(product.images || [])].filter(Boolean),
                ),
              )}
              video={product.video}
              videoThumbnail={product.videoThumbnail}
              alt={product.title}
            />

            {/* Right: Product Info */}
            <div className="flex-1">
              <ProductInfo product={product} />
            </div>
          </div>

          {/* Product Detail Tabs */}
          <ProductDetailTabs
            product={product}
            reviews={productReviews}
            reviewSummary={reviewSummary}
            deliveryOptions={getProductDeliveryOptions(product.deliveryRates)}
            deliveryNotes={deliveryNotes}
          />
        </Container>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pb-10 sm:pb-14 lg:pb-section">
          <ProductCarouselSection
            title="RELATED PRODUCTS"
            viewAllHref={`/shop/${product.gender}/${product.category}`}
            products={relatedProducts}
          />
        </section>
      )}

      {/* You May Also Like */}
      {recommendedProducts.length > 0 && (
        <section className="pb-10 sm:pb-14 lg:pb-section">
          <ProductCarouselSection
            title="YOU MAY ALSO LIKE"
            viewAllHref="/shop"
            products={recommendedProducts}
          />
        </section>
      )}
    </>
  );
}

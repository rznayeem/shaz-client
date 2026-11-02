export interface HeroSlide {
  id?: string;
  image: string;
  title: string;
  subtitle?: string;
  badge?: string;
  productSlug: string;
  buttonText: string;
  price?: number;
  originalPrice?: number;
  isActive: boolean;
  sortOrder: number;
}

export interface HeroCategoryCard {
  id?: string;
  image: string;
  title: string;
  subtitle?: string;
  badge?: string;
  categorySlug: string;
  link?: string;
  buttonText: string;
  isActive: boolean;
}

export interface HeroConfigData {
  _id?: string;
  slides: HeroSlide[];
  card1: HeroCategoryCard;
  card2: HeroCategoryCard;
  autoplay: boolean;
  autoplayInterval: number;
  enableBadges: boolean;
  overlayOpacity: number;
  updatedAt?: string;
}

export const DEFAULT_HERO_CLIENT_CONFIG: HeroConfigData = {
  slides: [
    {
      id: 'slide-1',
      image: '/images/home/hero-image-1.png',
      title: 'ROYAL KASHMIRI\nHERITAGE SHAWLS',
      subtitle: '100% Pure Export-Quality Kashmiri Wool with Hand-Woven Paisley Borders',
      badge: 'Signature Collection',
      productSlug: 'imperial-ivory-paisley-kashmiri-shawl',
      buttonText: 'Explore Shawl',
      price: 2450,
      originalPrice: 3200,
      isActive: true,
      sortOrder: 0,
    },
    {
      id: 'slide-2',
      image: '/images/home/hero-image-2.png',
      title: 'ARTISANAL KANI &\nPAISLEY WEAVE',
      subtitle: 'Timeless Warmth & Regal Drapes Crafted for Distinguished Elegance',
      badge: 'New Arrival',
      productSlug: 'royal-mahogany-border-kashmiri-shawl',
      buttonText: 'Shop Collection',
      price: 2650,
      originalPrice: 3450,
      isActive: true,
      sortOrder: 1,
    },
    {
      id: 'slide-3',
      image: '/images/home/hero-image-3.png',
      title: 'LUXURY CASHMERE\nWINTER WRAPS',
      subtitle: 'Featherlight Softness Meets Centuries-Old Kashmiri Craftsmanship',
      badge: 'Best Seller',
      productSlug: 'sozni-heritage-ivory-kashmiri-shawl',
      buttonText: 'Discover More',
      price: 2290,
      originalPrice: 2950,
      isActive: true,
      sortOrder: 2,
    },
  ],
  card1: {
    id: 'card-1',
    image: '/images/home/hero-image-2.png',
    title: 'PAISLEY\nEDITION',
    subtitle: 'Intricate woven borders in warm amber & mahogany',
    badge: 'Trending',
    categorySlug: 'new-arrival',
    link: '/shop/new-arrival',
    buttonText: 'Shop Now',
    isActive: true,
  },
  card2: {
    id: 'card-2',
    image: '/images/home/hero-image-3.png',
    title: 'HERITAGE\nSHAWLS',
    subtitle: 'Pure Kashmiri drapes for formal & festive occasions',
    badge: 'Exclusive',
    categorySlug: 'mens',
    link: '/shop/mens/kashmiri-shawl',
    buttonText: 'Shop Now',
    isActive: true,
  },
  autoplay: true,
  autoplayInterval: 5000,
  enableBadges: true,
  overlayOpacity: 85,
};

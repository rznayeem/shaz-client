import { getProductsAction } from '@/actions/productActions';
import type { Product } from '@/types/product';
import type { ProductDetail } from '@/types/productDetail';

export const SHAWL_SIZE_CHART = {
  title: 'Size Guide - Royal Kashmiri Shawl',
  columns: ['Free Size (40×80)', 'King Size (45×90)'],
  rows: [
    {
      point: 'LENGTH (IN)',
      values: { 'Free Size (40×80)': '80', 'King Size (45×90)': '90' },
    },
    {
      point: 'WIDTH (IN)',
      values: { 'Free Size (40×80)': '40', 'King Size (45×90)': '45' },
    },
    {
      point: 'BORDER WIDTH (IN)',
      values: { 'Free Size (40×80)': '4.5', 'King Size (45×90)': '5.0' },
    },
  ],
  unit: 'IN',
  notes: 'Generous full-body drape suitable for all body types. Measurements in inches.',
};

export const SHAZ_FALLBACK_PRODUCTS: ProductDetail[] = [
  {
    _id: 'shaz-shawl-1',
    id: 'shaz-shawl-1',
    slug: 'imperial-ivory-paisley-kashmiri-shawl',
    title: 'Imperial Ivory Paisley Kashmiri Shawl',
    sku: 'SHZ-KSH-001',
    price: 2450,
    originalPrice: 3200,
    costPrice: 1450,
    discount: '-23%',
    image: '/images/products/shawl-draped-1.jpg',
    images: [
      '/images/products/shawl-draped-1.jpg',
      '/images/products/shawl-folded-2.jpg',
    ],
    gender: 'mens',
    category: 'kashmiri-shawl',
    collections: ['new-arrival', 'best-seller', 'seasonal'],
    description:
      '<p>Experience regal warmth with the <strong>Imperial Ivory Paisley Kashmiri Shawl</strong> by <strong>SHAZ</strong>. Crafted from 100% pure export-quality Kashmiri wool, this distinguished piece showcases an ivory cream body framed by a richly woven paisley border in warm amber, espresso, and antique bronze.</p><ul><li><strong>Material:</strong> 100% Pure Kashmiri Wool (Export Quality)</li><li><strong>Weave:</strong> High-density soft twill weave with artisanal jacquard paisley border</li><li><strong>Dimensions:</strong> Generous full-body drape (40 × 80 inches / 45 × 90 inches)</li><li><strong>Care:</strong> Dry clean recommended or gentle cold hand wash</li></ul>',
    descriptionParagraphs: [
      'Experience regal warmth with the Imperial Ivory Paisley Kashmiri Shawl by SHAZ. Crafted from 100% pure export-quality Kashmiri wool, this distinguished piece showcases an ivory cream body framed by a richly woven paisley border in warm amber, espresso, and antique bronze.',
      'Designed to drape effortlessly over Panjabis, formal suits, or winter ensembles, it delivers featherlight comfort with exceptional insulation during chilly evenings and festive gatherings.',
    ],
    sizeChart: SHAWL_SIZE_CHART,
    rating: 4.9,
    reviewCount: 48,
    colors: [
      { name: 'Ivory Paisley', hex: '#F5F1E8' },
      { name: 'Mahogany Border', hex: '#54231F' },
    ],
    sizes: ['Free Size (40×80)', 'King Size (45×90)'],
    variants: [
      { color: 'Ivory Paisley', size: 'Free Size (40×80)', stock: 25, sku: 'SHZ-KSH-001-IV-FS' },
      { color: 'Ivory Paisley', size: 'King Size (45×90)', stock: 18, sku: 'SHZ-KSH-001-IV-KS' },
      { color: 'Mahogany Border', size: 'Free Size (40×80)', stock: 15, sku: 'SHZ-KSH-001-MH-FS' },
    ],
    stock: 58,
    lowStockThreshold: 5,
    isPublished: true,
    estimatedDelivery: '1–3 Days Inside Dhaka, 2–4 Days Nationwide',
    returnDays: 7,
    tags: ['kashmiri shawl', 'shawl', 'mens shawl', 'paisley shawl', 'winter shawl', 'shaz'],
  },
  {
    _id: 'shaz-shawl-2',
    id: 'shaz-shawl-2',
    slug: 'royal-mahogany-border-kashmiri-shawl',
    title: 'Royal Mahogany Border Kashmiri Shawl',
    sku: 'SHZ-KSH-002',
    price: 2650,
    originalPrice: 3450,
    costPrice: 1550,
    discount: '-23%',
    image: '/images/products/shawl-folded-2.jpg',
    images: [
      '/images/products/shawl-folded-2.jpg',
      '/images/products/shawl-draped-1.jpg',
    ],
    gender: 'mens',
    category: 'paisley-shawl',
    collections: ['new-arrival', 'best-seller', 'special-offers'],
    description:
      '<p>The <strong>Royal Mahogany Border Kashmiri Shawl</strong> celebrates centuries-old Kashmiri loom artistry. Featuring a fine textured off-white base accented by bold amber-ochre corner medallions and intricate floral-paisley borders, this shawl is a statement of timeless refinement.</p><ul><li><strong>Material:</strong> 100% Pure Kashmiri Wool with woven Kani-style border</li><li><strong>Finish:</strong> Soft brushed texture with hand-finished fringe edges</li><li><strong>Occasion:</strong> Weddings, winter receptions, cultural gatherings & everyday luxury</li></ul>',
    descriptionParagraphs: [
      'The Royal Mahogany Border Kashmiri Shawl celebrates centuries-old Kashmiri loom artistry. Featuring a fine textured off-white base accented by bold amber-ochre corner medallions and intricate floral-paisley borders, this shawl is a statement of timeless refinement.',
      'Each border motif is densely woven so the pattern remains crisp and vibrant season after season.',
    ],
    sizeChart: SHAWL_SIZE_CHART,
    rating: 5.0,
    reviewCount: 36,
    colors: [
      { name: 'Cream & Amber Paisley', hex: '#EFE8DA' },
      { name: 'Espresso Bronze', hex: '#54231F' },
    ],
    sizes: ['Free Size (40×80)', 'King Size (45×90)'],
    variants: [
      { color: 'Cream & Amber Paisley', size: 'Free Size (40×80)', stock: 22, sku: 'SHZ-KSH-002-CA-FS' },
      { color: 'Cream & Amber Paisley', size: 'King Size (45×90)', stock: 14, sku: 'SHZ-KSH-002-CA-KS' },
      { color: 'Espresso Bronze', size: 'Free Size (40×80)', stock: 12, sku: 'SHZ-KSH-002-EB-FS' },
    ],
    stock: 48,
    lowStockThreshold: 5,
    isPublished: true,
    estimatedDelivery: '1–3 Days Inside Dhaka, 2–4 Days Nationwide',
    returnDays: 7,
    tags: ['kashmiri shawl', 'paisley border shawl', 'luxury shawl', 'shaz'],
  },
  {
    _id: 'shaz-shawl-3',
    id: 'shaz-shawl-3',
    slug: 'sozni-heritage-ivory-kashmiri-shawl',
    title: 'Sozni Heritage Ivory Kashmiri Shawl',
    sku: 'SHZ-KSH-003',
    price: 2290,
    originalPrice: 2950,
    costPrice: 1350,
    discount: '-22%',
    image: '/images/products/shawl-draped-1.jpg',
    images: [
      '/images/products/shawl-draped-1.jpg',
      '/images/products/shawl-folded-2.jpg',
    ],
    gender: 'mens',
    category: 'kani-shawl',
    collections: ['best-seller', 'seasonal'],
    description:
      '<p>Tailored for connoisseurs of understated luxury, the <strong>Sozni Heritage Ivory Kashmiri Shawl</strong> pairs a luminous warm-ivory weave with classic Kashmiri pallu borders. Lightweight yet remarkably warm, it folds neatly or drapes across the shoulders with commanding presence.</p>',
    descriptionParagraphs: [
      'Tailored for connoisseurs of understated luxury, the Sozni Heritage Ivory Kashmiri Shawl pairs a luminous warm-ivory weave with classic Kashmiri pallu borders.',
      'Lightweight yet remarkably warm, it folds neatly or drapes across the shoulders with commanding presence.',
    ],
    sizeChart: SHAWL_SIZE_CHART,
    rating: 4.8,
    reviewCount: 29,
    colors: [{ name: 'Warm Ivory', hex: '#F5F1E8' }],
    sizes: ['Free Size (40×80)', 'King Size (45×90)'],
    variants: [
      { color: 'Warm Ivory', size: 'Free Size (40×80)', stock: 30, sku: 'SHZ-KSH-003-WI-FS' },
      { color: 'Warm Ivory', size: 'King Size (45×90)', stock: 20, sku: 'SHZ-KSH-003-WI-KS' },
    ],
    stock: 50,
    lowStockThreshold: 5,
    isPublished: true,
    estimatedDelivery: '1–3 Days Inside Dhaka, 2–4 Days Nationwide',
    returnDays: 7,
    tags: ['kani shawl', 'kashmiri shawl', 'ivory shawl', 'shaz'],
  },
  {
    _id: 'shaz-shawl-4',
    id: 'shaz-shawl-4',
    slug: 'artisanal-pashmina-touch-paisley-wrap',
    title: 'Artisanal Pashmina Touch Paisley Wrap',
    sku: 'SHZ-KSH-004',
    price: 2550,
    originalPrice: 3300,
    costPrice: 1500,
    discount: '-23%',
    image: '/images/products/shawl-folded-2.jpg',
    images: [
      '/images/products/shawl-folded-2.jpg',
      '/images/products/shawl-draped-1.jpg',
    ],
    gender: 'womens',
    category: 'kashmiri-shawl',
    collections: ['new-arrival', 'seasonal', 'special-offers'],
    description:
      '<p>An heirloom-worthy winter wrap crafted for effortless grace. The <strong>Artisanal Pashmina Touch Paisley Wrap</strong> features a butter-soft Kashmiri wool body and a richly detailed botanical paisley border that complements both sarees and contemporary winterwear.</p>',
    descriptionParagraphs: [
      'An heirloom-worthy winter wrap crafted for effortless grace. The Artisanal Pashmina Touch Paisley Wrap features a butter-soft Kashmiri wool body and a richly detailed botanical paisley border that complements both sarees and contemporary winterwear.',
    ],
    sizeChart: SHAWL_SIZE_CHART,
    rating: 4.9,
    reviewCount: 41,
    colors: [
      { name: 'Ivory Gold', hex: '#F5F1E8' },
      { name: 'Spiced Amber', hex: '#C87D32' },
    ],
    sizes: ['Free Size (40×80)', 'King Size (45×90)'],
    variants: [
      { color: 'Ivory Gold', size: 'Free Size (40×80)', stock: 24, sku: 'SHZ-KSH-004-IG-FS' },
      { color: 'Spiced Amber', size: 'Free Size (40×80)', stock: 16, sku: 'SHZ-KSH-004-SA-FS' },
    ],
    stock: 40,
    lowStockThreshold: 5,
    isPublished: true,
    estimatedDelivery: '1–3 Days Inside Dhaka, 2–4 Days Nationwide',
    returnDays: 7,
    tags: ['womens shawl', 'kashmiri wrap', 'pashmina shawl', 'shaz'],
  },
  {
    _id: 'shaz-shawl-5',
    id: 'shaz-shawl-5',
    slug: 'noble-amber-medallion-kashmiri-shawl',
    title: 'Noble Amber Medallion Kashmiri Shawl',
    sku: 'SHZ-KSH-005',
    price: 2790,
    originalPrice: 3600,
    costPrice: 1650,
    discount: '-23%',
    image: '/images/products/shawl-folded-2.jpg',
    images: [
      '/images/products/shawl-folded-2.jpg',
      '/images/products/shawl-draped-1.jpg',
    ],
    gender: 'mens',
    category: 'pashmina-shawl',
    collections: ['new-arrival', 'special-offers'],
    description:
      '<p>Distinguished by its signature amber-gold corner medallion and contrasting espresso-ribbed end panels, the <strong>Noble Amber Medallion Kashmiri Shawl</strong> exemplifies authentic Kashmiri textile heritage. Ideal for gifting or personal collection.</p>',
    descriptionParagraphs: [
      'Distinguished by its signature amber-gold corner medallion and contrasting espresso-ribbed end panels, the Noble Amber Medallion Kashmiri Shawl exemplifies authentic Kashmiri textile heritage. Ideal for gifting or personal collection.',
    ],
    sizeChart: SHAWL_SIZE_CHART,
    rating: 4.9,
    reviewCount: 22,
    colors: [{ name: 'Ivory & Amber Medallion', hex: '#F5F1E8' }],
    sizes: ['Free Size (40×80)', 'King Size (45×90)'],
    variants: [
      { color: 'Ivory & Amber Medallion', size: 'Free Size (40×80)', stock: 20, sku: 'SHZ-KSH-005-IA-FS' },
      { color: 'Ivory & Amber Medallion', size: 'King Size (45×90)', stock: 15, sku: 'SHZ-KSH-005-IA-KS' },
    ],
    stock: 35,
    lowStockThreshold: 5,
    isPublished: true,
    estimatedDelivery: '1–3 Days Inside Dhaka, 2–4 Days Nationwide',
    returnDays: 7,
    tags: ['kashmiri shawl', 'gift shawl', 'pashmina touch', 'shaz'],
  },
  {
    _id: 'shaz-shawl-6',
    id: 'shaz-shawl-6',
    slug: 'sultanate-woven-border-kashmiri-stole',
    title: 'Sultanate Woven Border Kashmiri Stole',
    sku: 'SHZ-KSH-006',
    price: 2150,
    originalPrice: 2800,
    costPrice: 1250,
    discount: '-23%',
    image: '/images/products/shawl-draped-1.jpg',
    images: [
      '/images/products/shawl-draped-1.jpg',
      '/images/products/shawl-folded-2.jpg',
    ],
    gender: 'womens',
    category: 'paisley-shawl',
    collections: ['best-seller', 'seasonal', 'special-offers'],
    description:
      '<p>Graceful, versatile, and sumptuously soft, the <strong>Sultanate Woven Border Kashmiri Stole</strong> brings royal Kashmiri paisley craftsmanship to everyday winter styling.</p>',
    descriptionParagraphs: [
      'Graceful, versatile, and sumptuously soft, the Sultanate Woven Border Kashmiri Stole brings royal Kashmiri paisley craftsmanship to everyday winter styling.',
    ],
    sizeChart: SHAWL_SIZE_CHART,
    rating: 4.8,
    reviewCount: 31,
    colors: [{ name: 'Antique Ivory', hex: '#F5F1E8' }],
    sizes: ['Free Size (40×80)'],
    variants: [
      { color: 'Antique Ivory', size: 'Free Size (40×80)', stock: 28, sku: 'SHZ-KSH-006-AI-FS' },
    ],
    stock: 28,
    lowStockThreshold: 5,
    isPublished: true,
    estimatedDelivery: '1–3 Days Inside Dhaka, 2–4 Days Nationwide',
    returnDays: 7,
    tags: ['kashmiri stole', 'paisley shawl', 'womens shawl', 'shaz'],
  },
];

// Dynamic asynchronous getters connecting directly to real database products with SHAZ shawl fallbacks
export async function getNewArrivalProducts(): Promise<Product[]> {
  const { data = [] } = await getProductsAction({ collection: 'new-arrival', limit: 10 });
  return data.length > 0 ? data : SHAZ_FALLBACK_PRODUCTS;
}

export async function getBestSellerProducts(): Promise<Product[]> {
  const { data = [] } = await getProductsAction({ collection: 'best-seller', limit: 10 });
  return data.length > 0 ? data : SHAZ_FALLBACK_PRODUCTS;
}

export async function getSeasonalCollectionProducts(): Promise<Product[]> {
  const { data = [] } = await getProductsAction({ collection: 'seasonal', limit: 10 });
  return data.length > 0 ? data : SHAZ_FALLBACK_PRODUCTS;
}

export async function getSpecialOffersProducts(): Promise<Product[]> {
  const { data = [] } = await getProductsAction({ collection: 'special-offers', limit: 10 });
  return data.length > 0 ? data : SHAZ_FALLBACK_PRODUCTS;
}

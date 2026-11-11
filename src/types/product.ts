// ─── Product Gender (who it's for) ──────────────────────────────
export type ProductGender = 'mens' | 'womens' | 'kids' | 'unisex';

// ─── Collection Slugs (how it's marketed) ───────────────────────
export type ProductCollection =
  | 'new-arrival'
  | 'best-seller'
  | 'seasonal'
  | 'special-offers';

export type ProductSize = 'S' | 'M' | 'L' | 'XL' | 'XXL' | string;

export type ProductVariant = {
  _id?: string;
  color: string;
  size: string;
  stock: number;
  sku?: string;
};

export type ProductDeliveryRates = {
  isCustom?: boolean;
  insideDhaka?: number;
  subDhaka?: number;
  outsideDhaka?: number;
};

// ─── Base Product Type (used in listing grids & carousels) ──────
export type Product = {
  _id?: string;
  id?: string;
  slug: string;
  title: string;
  sku?: string;
  price: number;
  originalPrice?: number;
  discount?: string;
  image: string;
  // ─── Taxonomy ─────────────────────────────────
  gender: ProductGender;
  category: string; // 'jeans', 'polo-tshirt', '3pc', etc.
  // ─── Collections ──────────────────────────────
  collections: ProductCollection[];
  stock?: number;
  variants?: ProductVariant[];
  costPrice?: number;
  lowStockThreshold?: number;
  isPublished?: boolean;
  video?: string;
  videoThumbnail?: string;
  deliveryRates?: ProductDeliveryRates;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
};


import type { Product, ProductSize, ProductVariant, ProductDeliveryRates } from './product';
export type { ProductVariant, ProductDeliveryRates };

export type ProductColor = {
  name: string;
  hex: string;
  image?: string;
  labelBn?: string;
  _id?: string;
};

export type SizeChartRow = {
  size: string;
  length?: number;
  chest?: number;
  shoulder?: number;
  sleeve?: number;
  _id?: string;
  [key: string]: string | number | undefined;
};

export type SizeChartMeasurementRow = {
  point: string;
  values: Record<string, string | number>;
};

export type DynamicSizeChart = {
  title?: string;
  columns: string[];
  rows: SizeChartMeasurementRow[];
  unit?: string;
  notes?: string;
};

export type ProductDetail = Product & {
  _id?: string;
  id?: string;
  description?: string;
  descriptionParagraphs: string[];
  sizeChart?: DynamicSizeChart | SizeChartRow[] | null;
  rating: number;
  reviewCount: number;
  colors: ProductColor[];
  sizes: ProductSize[];
  stock: number;
  images: string[];
  video?: string;
  videoThumbnail?: string;
  estimatedDelivery: string;
  returnDays: number;
  tags?: string[];
};

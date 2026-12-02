'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Loader2,
  Save,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  Palette,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  Truck,
  ImagePlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { uploadToCloudinary } from '@/utils/uploadToCloudinary';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ImageUpload } from '@/components/dashboard/image-upload';
import { VideoUpload } from '@/components/dashboard/video-upload';
import { TagInput } from '@/components/dashboard/tag-input';
import { SizeChartEditor } from './size-chart-editor';
import { normalizeSizeChart } from '@/lib/sizeChart';
import type { DynamicSizeChart, ProductDetail } from '@/types/productDetail';
import { Video } from 'lucide-react';

import {
  createProductAction,
  updateProductAction,
} from '@/actions/productActions';
import { getCategoriesAction } from '@/actions/categoryActions';

const genders = ['mens', 'womens', 'kids', 'unisex'];
const categories = [
  'kashmiri-shawl',
  'paisley-shawl',
  'kani-shawl',
  'pashmina-shawl',
  'kids-winter-set',
  'kids-party-set',
  'kids-2pc-set',
  'jeans',
  'formal-shirt',
  'casual-shirt',
  'polo-tshirt',
  'hoodies-sweatshirts',
  '1pc',
  '2pc',
  '3pc',
  'tshirts',
  'pants',
  'combo',
];

const POPULAR_COLORS = [
  { name: 'Ivory Paisley', hex: '#F5F1E8' },
  { name: 'Royal Mahogany', hex: '#54231F' },
  { name: 'Spiced Amber', hex: '#C87D32' },
  { name: 'Warm Cream', hex: '#EFE8DA' },
  { name: 'Lavender Purple', hex: '#9B7EDE' },
  { name: 'Peach Coral', hex: '#F47C7C' },
  { name: 'Crimson Red', hex: '#D91E2A' },
  { name: 'Black', hex: '#111111' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Deep Blue', hex: '#1B365D' },
  { name: 'Navy Blue', hex: '#0A192F' },
  { name: 'Light Wash', hex: '#7BA4D0' },
  { name: 'Medium Wash', hex: '#4A76A8' },
  { name: 'Washed Black', hex: '#2B2B2B' },
  { name: 'Olive Green', hex: '#556B2F' },
  { name: 'Grey', hex: '#808080' },
  { name: 'Khaki', hex: '#C3B091' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Maroon', hex: '#800000' },
];

const COMMON_HEX_NAMES: Record<string, string> = {
  '#f5f1e8': 'Ivory Paisley',
  '#54231f': 'Royal Mahogany',
  '#c87d32': 'Spiced Amber',
  '#efe8da': 'Warm Cream',
  '#000000': 'Black',
  '#111111': 'Black',
  '#ffffff': 'White',
  '#1b365d': 'Deep Blue',
  '#0a192f': 'Navy Blue',
  '#7ba4d0': 'Light Wash',
  '#4a76a8': 'Medium Wash',
  '#2b2b2b': 'Washed Black',
  '#556b2f': 'Olive Green',
  '#808080': 'Grey',
  '#c3b091': 'Khaki',
  '#f5f5dc': 'Beige',
  '#800000': 'Maroon',
};

type EditableVariant = {
  color: string;
  size: string;
  stock: number;
  sku?: string;
};

interface ProductFormProps {
  product?: Partial<ProductDetail>;
  mode: 'create' | 'edit';
}

export function ProductForm({ product, mode }: ProductFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [title, setTitle] = useState(product?.title || '');
  const [slug, setSlug] = useState(product?.slug || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price || '');
  const [originalPrice, setOriginalPrice] = useState(
    product?.originalPrice || '',
  );
  const [discount, setDiscount] = useState(product?.discount || '');

  const [gender, setGender] = useState(product?.gender || 'mens');
  const [category, setCategory] = useState(product?.category || 'kashmiri-shawl');
  const [availableCategories, setAvailableCategories] =
    useState<string[]>(categories);

  useEffect(() => {
    getCategoriesAction({ isActive: true })
      .then(res => {
        if (res.success && res.data && res.data.length > 0) {
          const dynamicCategories = res.data.map(
            (c: { slug?: string; name: string }) =>
              c.slug || c.name.toLowerCase().replace(/\s+/g, '-'),
          );
          const merged = Array.from(
            new Set([...dynamicCategories, ...categories]),
          );
          setAvailableCategories(merged);
        }
      })
      .catch(() => {});
  }, []);

  const [collections, setCollections] = useState<string[]>(
    product?.collections || [],
  );
  const [tags, setTags] = useState<string[]>(product?.tags || []);

  const [image, setImage] = useState<string | null>(product?.image || null);
  const [gallery, setGallery] = useState<string[]>(product?.images || []);
  const [video, setVideo] = useState<string | null>(product?.video || null);

  const [stock, setStock] = useState<number>(product?.stock || 0);
  const [costPrice, setCostPrice] = useState(product?.costPrice || '');
  const [lowStockThreshold, setLowStockThreshold] = useState(
    product?.lowStockThreshold ?? 5,
  );
  const [isPublished, setIsPublished] = useState(
    product ? product.isPublished : true,
  );

  const [isCustomDelivery, setIsCustomDelivery] = useState<boolean>(
    Boolean(product?.deliveryRates?.isCustom),
  );
  const [insideDhakaCharge, setInsideDhakaCharge] = useState<string>(
    product?.deliveryRates?.insideDhaka != null
      ? String(product.deliveryRates.insideDhaka)
      : '80',
  );
  const [subDhakaCharge, setSubDhakaCharge] = useState<string>(
    product?.deliveryRates?.subDhaka != null
      ? String(product.deliveryRates.subDhaka)
      : '100',
  );
  const [outsideDhakaCharge, setOutsideDhakaCharge] = useState<string>(
    product?.deliveryRates?.outsideDhaka != null
      ? String(product.deliveryRates.outsideDhaka)
      : '130',
  );

  const [colors, setColors] = useState<
    { name: string; hex: string; image?: string; labelBn?: string }[]
  >(product?.colors && product.colors.length > 0 ? product.colors : []);
  const [uploadingColorIdx, setUploadingColorIdx] = useState<number | null>(
    null,
  );

  const standardSizeOptions = [
    'Free Size (40×80)',
    'King Size (45×90)',
    'Free Size',
    '2-3 Yrs (20)',
    '3-4 Yrs (22)',
    '5-6 Yrs (24)',
    '7-8 Yrs (26)',
    '9-10 Yrs (28)',
    '11-12 Yrs (30)',
    'XS',
    'S',
    'M',
    'L',
    'XL',
    'XXL',
    '3XL',
    '28',
    '30',
    '32',
    '34',
    '36',
    '38',
  ];
  const [sizes, setSizes] = useState<string[]>(
    product?.sizes && product.sizes.length > 0
      ? product.sizes
      : ['Free Size (40×80)', 'King Size (45×90)'],
  );
  const [customSizeInput, setCustomSizeInput] = useState('');

  const [sizeChart, setSizeChart] = useState<DynamicSizeChart | null>(() =>
    normalizeSizeChart(product?.sizeChart, product?.title),
  );

  const [variants, setVariants] = useState<
    {
      color: string;
      size: string;
      stock: number;
      sku?: string;
    }[]
  >(product?.variants || []);

  const [variantViewMode, setVariantViewMode] = useState<'grouped' | 'table'>(
    'grouped',
  );
  const [bulkStockValue, setBulkStockValue] = useState<string>('');
  const [colorBulkStock, setColorBulkStock] = useState<Record<string, string>>(
    {},
  );

  const hasVariants = variants.length > 0;
  const computedVariantStock = variants.reduce(
    (sum, v) => sum + (Number(v.stock) || 0),
    0,
  );
  const effectiveTotalStock = hasVariants
    ? computedVariantStock
    : Number(stock) || 0;

  const toggleSize = (s: string) => {
    if (sizes.includes(s)) {
      setSizes(sizes.filter(item => item !== s));
    } else {
      setSizes([...sizes, s]);
    }
  };

  const addCustomSize = () => {
    const trimmed = customSizeInput.trim().toUpperCase();
    if (!trimmed) return;
    if (sizes.includes(trimmed)) {
      toast.error(`Size "${trimmed}" is already added.`);
      return;
    }
    setSizes([...sizes, trimmed]);
    setCustomSizeInput('');
  };

  const addColorPreset = (preset: { name: string; hex: string }) => {
    const existing = colors.find(
      c => c.name.toLowerCase() === preset.name.toLowerCase(),
    );
    if (existing) {
      toast.info(`Color "${preset.name}" is already added.`);
      return;
    }
    setColors(prev => [...prev, { name: preset.name, hex: preset.hex }]);
    toast.success(`Added color: ${preset.name}`);
  };

  const addColor = (name?: string, hex?: string) => {
    const defaultName = name || `Color ${colors.length + 1}`;
    const defaultHex = hex || '#111111';
    setColors(prev => [...prev, { name: defaultName, hex: defaultHex }]);
  };

  const removeColor = (idx: number) => {
    const colorToRemove = colors[idx]?.name;
    setColors(prev => prev.filter((_, i) => i !== idx));
    if (colorToRemove) {
      setVariants(prev =>
        prev.filter(v => v.color.toLowerCase() !== colorToRemove.toLowerCase()),
      );
    }
  };

  const updateColorField = (
    idx: number,
    field: 'name' | 'hex' | 'image' | 'labelBn',
    value: string,
  ) => {
    setColors(prev => {
      const next = [...prev];
      const oldName = next[idx].name;
      next[idx] = { ...next[idx], [field]: value };

      // Auto-suggest name if user picks a recognized hex and name was empty
      if (
        field === 'hex' &&
        (!next[idx].name || next[idx].name.startsWith('Color '))
      ) {
        const hexNormalized = value.toLowerCase();
        if (COMMON_HEX_NAMES[hexNormalized]) {
          next[idx].name = COMMON_HEX_NAMES[hexNormalized];
        }
      }

      // If color name changed, update corresponding variants
      if (field === 'name' && oldName && oldName !== value) {
        setVariants(vList =>
          vList.map(v =>
            v.color.toLowerCase() === oldName.toLowerCase()
              ? { ...v, color: value }
              : v,
          ),
        );
      }

      return next;
    });
  };

  const handleColorImageUpload = async (idx: number, file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file for this color.');
      return;
    }
    setUploadingColorIdx(idx);
    try {
      const url = await uploadToCloudinary(file, 'shaz_products');
      updateColorField(idx, 'image', url);
      toast.success('Color image uploaded!');
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Failed to upload color image';
      toast.error(msg);
    } finally {
      setUploadingColorIdx(null);
    }
  };

  // Auto-Generate Variant Matrix (Colors × Sizes)
  const generateVariants = () => {
    // Auto-name any color that has an empty name
    let effectiveColors = [...colors];
    let didFixColorNames = false;

    effectiveColors = effectiveColors.map((c, idx) => {
      if (!c.name || !c.name.trim()) {
        didFixColorNames = true;
        const suggested =
          COMMON_HEX_NAMES[c.hex?.toLowerCase()] || `Color ${idx + 1}`;
        return { ...c, name: suggested };
      }
      return c;
    });

    if (didFixColorNames) {
      setColors(effectiveColors);
      toast.info('Assigned names to colors with missing names.');
    }

    if (effectiveColors.length === 0) {
      effectiveColors = [{ name: 'Standard', hex: '#111111' }];
      setColors(effectiveColors);
      toast.info('Added standard color for variant matrix.');
    }

    const validSizes = sizes.filter(s => s.trim());
    if (validSizes.length === 0) {
      toast.error('Please select at least one size from the list above.');
      return;
    }

    const newVariants: typeof variants = [];
    const baseSku = (product?.sku || slug || title || 'SHZ')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '-')
      .slice(0, 12);

    for (const c of effectiveColors) {
      for (const s of validSizes) {
        const existing = variants.find(
          v =>
            v.color.toLowerCase() === c.name.trim().toLowerCase() &&
            v.size.toLowerCase() === s.trim().toLowerCase(),
        );
        if (existing) {
          newVariants.push(existing);
        } else {
          const colorCode = c.name
            .trim()
            .toUpperCase()
            .replace(/\s+/g, '')
            .slice(0, 3);
          const sizeCode = s.trim().toUpperCase();
          newVariants.push({
            color: c.name.trim(),
            size: s.trim(),
            stock: 10,
            sku: `${baseSku}-${colorCode}-${sizeCode}`,
          });
        }
      }
    }

    setVariants(newVariants);
    toast.success(
      `Generated ${newVariants.length} variant combinations (${effectiveColors.length} colors × ${validSizes.length} sizes).`,
    );
  };

  // Bulk stock for all variants
  const applyBulkStock = () => {
    const val = parseInt(bulkStockValue);
    if (isNaN(val) || val < 0) {
      toast.error('Please enter a valid non-negative number');
      return;
    }
    setVariants(prev => prev.map(v => ({ ...v, stock: val })));
    toast.success(`Set all ${variants.length} variants to ${val} stock`);
  };

  // Bulk stock for a single color
  const applyColorBulkStock = (colorName: string) => {
    const rawVal = colorBulkStock[colorName];
    const val = parseInt(rawVal);
    if (isNaN(val) || val < 0) {
      toast.error(`Please enter a valid stock number for ${colorName}`);
      return;
    }
    setVariants(prev =>
      prev.map(v =>
        v.color.toLowerCase() === colorName.toLowerCase()
          ? { ...v, stock: val }
          : v,
      ),
    );
    toast.success(`Set all sizes of "${colorName}" to ${val} stock`);
  };

  const addSingleVariant = (targetColor?: string) => {
    const defaultColor = targetColor || colors[0]?.name || 'Standard';
    const defaultSize = sizes[0] || 'M';
    setVariants(prev => [
      ...prev,
      {
        color: defaultColor,
        size: defaultSize,
        stock: 10,
        sku: '',
      },
    ]);
  };

  const removeVariant = (index: number) => {
    setVariants(prev => prev.filter((_, i) => i !== index));
  };

  const updateVariant = <K extends keyof EditableVariant>(
    index: number,
    field: K,
    value: EditableVariant[K],
  ) => {
    setVariants(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !price || !image) {
      toast.error('Please fill all required fields including main image.');
      return;
    }

    setIsLoading(true);

    try {
      // Clean colors: Ensure all have valid names and hex codes, preserving optional color image & Bangla label
      const cleanColors = colors
        .map((c, i) => ({
          name: (
            c.name ||
            COMMON_HEX_NAMES[c.hex?.toLowerCase()] ||
            `Color ${i + 1}`
          ).trim(),
          hex: c.hex || '#111111',
          ...(c.image?.trim() ? { image: c.image.trim() } : {}),
          ...(c.labelBn?.trim() ? { labelBn: c.labelBn.trim() } : {}),
        }))
        .filter(c => c.name !== '');

      const finalColors =
        cleanColors.length > 0
          ? cleanColors
          : [{ name: 'Standard', hex: '#111111' }];

      // Clean variants: Ensure all have valid color, size, and stock
      const cleanVariants = hasVariants
        ? variants
            .filter(
              v =>
                v.color &&
                v.size &&
                v.color.trim() !== '' &&
                v.size.trim() !== '',
            )
            .map(v => ({
              ...v,
              color: v.color.trim(),
              size: v.size.trim(),
              stock: Math.max(0, Number(v.stock) || 0),
            }))
        : undefined;

      const finalTotalStock =
        cleanVariants && cleanVariants.length > 0
          ? cleanVariants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)
          : Number(stock) || 0;

      const data = {
        title,
        slug,
        description,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        discount,
        gender,
        category,
        collections,
        tags,
        image,
        images: gallery,
        video: video || undefined,
        videoThumbnail: video ? (product?.videoThumbnail || image || undefined) : undefined,
        stock: finalTotalStock,
        variants: cleanVariants,
        costPrice: costPrice ? Number(costPrice) : undefined,
        lowStockThreshold: Number(lowStockThreshold),
        isPublished,
        colors: finalColors,
        descriptionParagraphs: description
          ? description.split('\n').filter(Boolean)
          : [],
        sizeChart: sizeChart,
        sizes: sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL'],
        estimatedDelivery: 'Inside Dhaka: 1-2 Days | Outside Dhaka: 3-5 Days',
        deliveryRates: isCustomDelivery
          ? {
              isCustom: true,
              insideDhaka: insideDhakaCharge !== '' ? Number(insideDhakaCharge) : 80,
              subDhaka: subDhakaCharge !== '' ? Number(subDhakaCharge) : 100,
              outsideDhaka: outsideDhakaCharge !== '' ? Number(outsideDhakaCharge) : 130,
            }
          : {
              isCustom: false,
            },
        returnDays: 7,
      };

      let res;
      if (mode === 'create') {
        res = await createProductAction(data);
      } else {
        res = await updateProductAction(product?._id as string, data);
      }

      if (res.success) {
        toast.success(res.message);
        router.push('/dashboard/products');
      } else {
        toast.error(res.message || 'Failed to save product');
      }
    } catch {
      toast.error(`Failed to ${mode} product.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Group variants by color for the color-based stock view
  const groupedVariantsByColor = colors.map(c => {
    const colorVars = variants
      .map((v, originalIdx) => ({ ...v, originalIdx }))
      .filter(v => v.color.toLowerCase() === c.name.toLowerCase());
    return {
      color: c,
      variants: colorVars,
      totalStock: colorVars.reduce((sum, v) => sum + (Number(v.stock) || 0), 0),
    };
  });

  // Handle variants with colors not in the main colors list
  const orphanedVariants = variants
    .map((v, originalIdx) => ({ ...v, originalIdx }))
    .filter(
      v => !colors.some(c => c.name.toLowerCase() === v.color.toLowerCase()),
    );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/products"
          className={buttonVariants({ variant: 'ghost', size: 'icon' })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'create' ? 'Add Product' : 'Edit Product'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {mode === 'create'
              ? 'Create a new product for your store'
              : 'Update existing product details'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Product Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g. Vintage Wash Denim Jeans"
                  value={title}
                  onChange={e => {
                    setTitle(e.target.value);
                    if (mode === 'create') {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/(^-|-$)+/g, ''),
                      );
                    }
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  placeholder="e.g. vintage-wash-denim-jeans"
                  value={slug}
                  onChange={e => setSlug(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your product materials, fit, care instructions..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Selling Price (TK) *</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="e.g. 2450"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="originalPrice">Original Price (TK)</Label>
                  <Input
                    id="originalPrice"
                    type="number"
                    placeholder="e.g. 2950"
                    value={originalPrice}
                    onChange={e => setOriginalPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">Discount Badge (Optional)</Label>
                <Input
                  id="discount"
                  placeholder="e.g. 15% OFF or SAVE 500 TK"
                  value={discount}
                  onChange={e => setDiscount(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Delivery & Shipping Rates */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#54231F]" />
                  Delivery & Shipping Charges
                </span>
                <Badge variant={isCustomDelivery ? 'default' : 'secondary'} className="text-[11px]">
                  {isCustomDelivery ? 'Custom Product Rates' : 'Standard Store Rates'}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Configure whether this product uses storewide standard delivery rates or custom combo rates.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 p-3.5 bg-muted/30 rounded-lg border border-border/50 text-xs">
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="radio"
                    name="deliveryRateMode"
                    checked={!isCustomDelivery}
                    onChange={() => setIsCustomDelivery(false)}
                    className="accent-primary w-4 h-4 cursor-pointer"
                  />
                  <span>Standard Store Rates (Inside: ৳80 &bull; Sub-Dhaka: ৳100 &bull; Outside: ৳130)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="radio"
                    name="deliveryRateMode"
                    checked={isCustomDelivery}
                    onChange={() => setIsCustomDelivery(true)}
                    className="accent-primary w-4 h-4 cursor-pointer"
                  />
                  <span>Custom Rates (for Combos / Heavy Box Packages)</span>
                </label>
              </div>

              {isCustomDelivery && (
                <div className="pt-2 space-y-3 animate-in fade-in duration-200">
                  <p className="text-xs text-muted-foreground">
                    Specify custom delivery charges for this product or combo box. Customers ordering this item will be charged these rates.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="insideDhakaCharge" className="text-xs font-semibold">Inside Dhaka (TK)</Label>
                      <Input
                        id="insideDhakaCharge"
                        type="number"
                        min="0"
                        placeholder="e.g. 100"
                        value={insideDhakaCharge}
                        onChange={e => setInsideDhakaCharge(e.target.value)}
                        required={isCustomDelivery}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="subDhakaCharge" className="text-xs font-semibold">Sub-Dhaka (Gazipur/Narayanganj) (TK)</Label>
                      <Input
                        id="subDhakaCharge"
                        type="number"
                        min="0"
                        placeholder="e.g. 120"
                        value={subDhakaCharge}
                        onChange={e => setSubDhakaCharge(e.target.value)}
                        required={isCustomDelivery}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="outsideDhakaCharge" className="text-xs font-semibold">Outside Dhaka (All 61 Districts) (TK)</Label>
                      <Input
                        id="outsideDhakaCharge"
                        type="number"
                        min="0"
                        placeholder="e.g. 150"
                        value={outsideDhakaCharge}
                        onChange={e => setOutsideDhakaCharge(e.target.value)}
                        required={isCustomDelivery}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Media */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Product Media</CardTitle>
              <CardDescription className="text-xs">
                Upload clear, high-resolution product photos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Main Product Image *</Label>
                <ImageUpload
                  value={image}
                  onChange={setImage}
                  folder="shaz_products"
                  label="Drop main product photo here, or browse files"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Gallery Images ({gallery.length}/6)</Label>
                  {gallery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setGallery([])}
                      className="text-xs text-destructive hover:underline cursor-pointer"
                    >
                      Clear all gallery
                    </button>
                  )}
                </div>

                {gallery.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {gallery.map((url, i) => (
                      <div
                        key={i}
                        className="relative aspect-square rounded-md overflow-hidden border group bg-muted"
                      >
                        <Image
                          src={url}
                          alt={`Gallery ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGallery(prev =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="absolute top-1 right-1 bg-black/70 hover:bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Remove image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {gallery.length < 6 && (
                  <ImageUpload
                    value={null}
                    onChange={url => {
                      if (url) setGallery(prev => [...prev, url]);
                    }}
                    folder="shaz_products"
                    label={
                      gallery.length === 0
                        ? 'Drop gallery images here, or browse files'
                        : '+ Add another gallery photo'
                    }
                  />
                )}
              </div>

              {/* Product Showcase Video */}
              <div className="space-y-2 pt-4 border-t border-border/60">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-1.5 text-xs font-semibold">
                    <Video className="h-4 w-4 text-primary" />
                    Product Showcase Video (Optional)
                  </Label>
                  {video && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      ✓ Video Attached
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload an MP4, WebM or MOV video, or paste a video link. This video will show interactively in the storefront gallery with a play indicator.
                </p>
                <VideoUpload
                  value={video}
                  onChange={setVideo}
                  folder="shaz_products/videos"
                />
              </div>
            </CardContent>
          </Card>

          {/* Colors Management */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Palette className="h-4 w-4 text-primary" />
                    Product Colors
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Define available colors and link each color to its photo (upload or pick from your uploaded media) so customers see the exact color photo.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addColor()}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Custom Color
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Popular Color Preset Chips */}
              <div className="space-y-1.5 p-3 rounded-lg bg-muted/40 border border-muted/80">
                <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                  <span>Quick Add Popular Colors (1-Click):</span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    Click to add swatch & name
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {POPULAR_COLORS.map(p => {
                    const isAdded = colors.some(
                      c => c.name.toLowerCase() === p.name.toLowerCase(),
                    );
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => addColorPreset(p)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                          isAdded
                            ? 'bg-primary/10 border-primary/40 text-primary font-semibold ring-1 ring-primary/30'
                            : 'bg-background hover:bg-muted text-foreground border-border hover:border-foreground/40'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: p.hex }}
                        />
                        <span>{p.name}</span>
                        {isAdded ? (
                          <CheckCircle2 className="h-3 w-3 text-primary ml-0.5" />
                        ) : (
                          <Plus className="h-3 w-3 text-muted-foreground ml-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Rows */}
              {colors.length === 0 ? (
                <div className="text-center py-6 border border-dashed rounded-lg bg-muted/10 text-muted-foreground text-xs">
                  No colors added yet. Click one of the quick chips above or
                  click &ldquo;Add Custom Color&rdquo;.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {colors.map((color, index) => {
                    const isNameEmpty = !color.name || color.name.trim() === '';
                    const availableProductPhotos = Array.from(
                      new Set([image, ...gallery].filter(Boolean) as string[]),
                    );
                    return (
                      <div
                        key={index}
                        className={`flex flex-col gap-2.5 p-2.5 rounded-lg border transition-colors ${
                          isNameEmpty
                            ? 'border-destructive/50 bg-destructive/5'
                            : 'border-border bg-card'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                          {/* Optional Per-Color Photo Upload */}
                          <div className="relative shrink-0 self-start sm:self-center">
                            <label
                              className="relative flex items-center justify-center w-11 h-11 rounded-md border border-dashed border-border hover:border-primary bg-muted/40 overflow-hidden cursor-pointer transition-colors"
                              title={
                                color.image
                                  ? 'Change photo for this color'
                                  : 'Upload photo for this color'
                              }
                            >
                              {uploadingColorIdx === index ? (
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                              ) : color.image ? (
                                <Image
                                  src={color.image}
                                  alt={color.name || `Color ${index + 1}`}
                                  fill
                                  sizes="44px"
                                  className="object-cover"
                                />
                              ) : (
                                <ImagePlus className="h-4 w-4 text-muted-foreground" />
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={uploadingColorIdx !== null}
                                onChange={e => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    void handleColorImageUpload(index, file);
                                  }
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {color.image && (
                              <button
                                type="button"
                                onClick={() => updateColorField(index, 'image', '')}
                                className="absolute -top-1.5 -right-1.5 bg-black/80 hover:bg-destructive text-white rounded-full p-0.5 cursor-pointer"
                                title="Clear color photo"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="relative">
                              <Input
                                placeholder="Color Name (e.g. Lavender Purple)"
                                value={color.name}
                                onChange={e =>
                                  updateColorField(index, 'name', e.target.value)
                                }
                                className={`h-9 text-xs font-medium ${isNameEmpty ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                              />
                              {isNameEmpty && (
                                <span className="text-[10px] text-destructive flex items-center gap-1 mt-1">
                                  <AlertCircle className="h-3 w-3" />
                                  Color name is required for order variants
                                </span>
                              )}
                            </div>
                            <Input
                              placeholder="Bangla Label (optional, e.g. ল্যাভেন্ডার)"
                              value={color.labelBn || ''}
                              onChange={e =>
                                updateColorField(index, 'labelBn', e.target.value)
                              }
                              className="h-9 text-xs"
                            />
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center gap-1.5 border rounded-md p-1 bg-background">
                              <input
                                type="color"
                                value={color.hex}
                                onChange={e =>
                                  updateColorField(index, 'hex', e.target.value)
                                }
                                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                                title="Pick Color"
                              />
                              <Input
                                placeholder="#HEX"
                                value={color.hex}
                                onChange={e =>
                                  updateColorField(index, 'hex', e.target.value)
                                }
                                className="w-20 h-7 uppercase font-mono text-[11px] p-1 border-0"
                              />
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => removeColor(index)}
                              title="Remove Color"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Quick 1-click picker from uploaded Main & Gallery photos */}
                        {availableProductPhotos.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/50">
                            <span className="text-[11px] text-muted-foreground">
                              Select photo for {color.name || `Color ${index + 1}`}:
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {availableProductPhotos.map((photoUrl, photoIdx) => {
                                const isAssigned = color.image === photoUrl;
                                return (
                                  <button
                                    key={photoUrl}
                                    type="button"
                                    onClick={() =>
                                      updateColorField(
                                        index,
                                        'image',
                                        isAssigned ? '' : photoUrl,
                                      )
                                    }
                                    title={
                                      isAssigned
                                        ? 'Selected photo (click to clear)'
                                        : `Assign photo #${photoIdx + 1} to ${color.name || 'this color'}`
                                    }
                                    className={`relative w-9 h-9 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                                      isAssigned
                                        ? 'border-primary ring-2 ring-primary/30 scale-105'
                                        : 'border-border opacity-75 hover:opacity-100 hover:border-foreground/50'
                                    }`}
                                  >
                                    <Image
                                      src={photoUrl}
                                      alt={`Option ${photoIdx + 1}`}
                                      fill
                                      sizes="36px"
                                      className="object-cover"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Available Sizes */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Available Sizes</CardTitle>
              <CardDescription className="text-xs">
                Select standard garment sizes or enter custom dimensions / waist
                sizes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {standardSizeOptions.map(sz => {
                  const active = sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                        active
                          ? 'bg-foreground text-background shadow-xs ring-1 ring-foreground'
                          : 'border border-border/80 text-muted-foreground hover:text-foreground hover:border-foreground'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                <Input
                  placeholder="Custom size (e.g. 40, Free Size, 2XL/3XL)..."
                  value={customSizeInput}
                  onChange={e => setCustomSizeInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSize();
                    }
                  }}
                  className="max-w-xs h-9 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCustomSize}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Custom Size
                </Button>
              </div>

              {sizes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs font-medium text-muted-foreground mr-1">
                    Active sizes ({sizes.length}):
                  </span>
                  {sizes.map(sz => (
                    <Badge
                      key={sz}
                      variant="secondary"
                      className="text-xs py-0.5 px-2 font-mono"
                    >
                      {sz}
                      <button
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className="ml-1.5 hover:text-destructive cursor-pointer"
                        title="Remove size"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Variant Stock Management (Color-Based Matrix) */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 space-y-0 pb-3">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" />
                  Variant Stock Management
                </CardTitle>
                <CardDescription className="text-xs">
                  Discrete stock tracking by color & size. Set individual
                  quantities for each variant.
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                {/* View Mode Toggle */}
                {variants.length > 0 && (
                  <div className="flex rounded-md border bg-muted/30 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setVariantViewMode('grouped')}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                        variantViewMode === 'grouped'
                          ? 'bg-background shadow-xs text-foreground font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      By Color
                    </button>
                    <button
                      type="button"
                      onClick={() => setVariantViewMode('table')}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                        variantViewMode === 'table'
                          ? 'bg-background shadow-xs text-foreground font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      All Variants
                    </button>
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateVariants}
                  className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Auto-Generate Matrix
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Quick Bulk Stock Action */}
              {variants.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-muted/40 border border-muted/80">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">
                      Bulk Global Stock:
                    </span>
                    <Input
                      type="number"
                      min="0"
                      placeholder="Qty"
                      value={bulkStockValue}
                      onChange={e => setBulkStockValue(e.target.value)}
                      className="w-20 h-8 text-xs"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={applyBulkStock}
                    >
                      Set All Variants
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="text-xs font-semibold bg-background"
                    >
                      {variants.length} combinations · {computedVariantStock}{' '}
                      units total
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-destructive hover:bg-destructive/10"
                      onClick={() => setVariants([])}
                    >
                      Clear Variants
                    </Button>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {variants.length === 0 ? (
                <div className="text-center py-8 px-4 border border-dashed rounded-lg bg-muted/20 space-y-3">
                  <Layers className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      No variant combinations configured
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                      Click <strong>&quot;Auto-Generate Matrix&quot;</strong>{' '}
                      above to automatically generate inventory rows for every
                      color and size pair, or leave blank to manage simple
                      single-number stock.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateVariants}
                    className="gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Generate Combinations Now
                  </Button>
                </div>
              ) : variantViewMode === 'grouped' ? (
                /* Grouped By Color View (Enterprise Fashion Standard) */
                <div className="space-y-4">
                  {groupedVariantsByColor.map(
                    ({ color, variants: colorVars, totalStock }, colorIdx) => (
                      <div
                        key={colorIdx}
                        className="rounded-lg border bg-card shadow-2xs overflow-hidden"
                      >
                        {/* Color Header Banner */}
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-muted/50 border-b">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-4 h-4 rounded-full border border-black/20 shadow-xs shrink-0"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span className="font-bold text-sm text-foreground">
                              {color.name}
                            </span>
                            <span className="font-mono text-xs text-muted-foreground">
                              {color.hex}
                            </span>
                            <Badge
                              variant="secondary"
                              className="text-[11px] font-mono font-medium"
                            >
                              {colorVars.length} sizes · {totalStock} units
                            </Badge>
                          </div>

                          {/* Quick stock for this specific color */}
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-muted-foreground hidden sm:inline">
                              Set all {color.name}:
                            </span>
                            <Input
                              type="number"
                              min="0"
                              placeholder="Qty"
                              value={colorBulkStock[color.name] || ''}
                              onChange={e =>
                                setColorBulkStock(prev => ({
                                  ...prev,
                                  [color.name]: e.target.value,
                                }))
                              }
                              className="w-16 h-7 text-xs"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs"
                              onClick={() => applyColorBulkStock(color.name)}
                            >
                              Apply
                            </Button>
                          </div>
                        </div>

                        {/* Sizes for this Color */}
                        {colorVars.length === 0 ? (
                          <div className="p-4 text-center text-xs text-muted-foreground space-y-2">
                            <p>No sizes configured for {color.name}.</p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              onClick={() => {
                                const baseSku = (
                                  product?.sku ||
                                  slug ||
                                  title ||
                                  'SHZ'
                                )
                                  .toUpperCase()
                                  .replace(/[^A-Z0-9]/g, '-')
                                  .slice(0, 12);
                                const colorCode = color.name
                                  .trim()
                                  .toUpperCase()
                                  .replace(/\s+/g, '')
                                  .slice(0, 3);
                                const newRows = sizes.map(s => ({
                                  color: color.name,
                                  size: s,
                                  stock: 10,
                                  sku: `${baseSku}-${colorCode}-${s.toUpperCase()}`,
                                }));
                                setVariants(prev => [...prev, ...newRows]);
                                toast.success(
                                  `Populated sizes for ${color.name}`,
                                );
                              }}
                            >
                              Populate all sizes for {color.name}
                            </Button>
                          </div>
                        ) : (
                          <div className="divide-y divide-border/60">
                            {colorVars.map((v, vSubIdx) => {
                              const isZero = Number(v.stock) === 0;
                              const isLow =
                                Number(v.stock) > 0 &&
                                Number(v.stock) <= (lowStockThreshold || 5);

                              return (
                                <div
                                  key={vSubIdx}
                                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 transition-colors ${
                                    isZero
                                      ? 'bg-destructive/3'
                                      : 'hover:bg-muted/20'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-32">
                                    <Badge
                                      variant="outline"
                                      className="font-mono text-xs font-bold px-2 py-0.5 bg-background shadow-2xs"
                                    >
                                      Size {v.size}
                                    </Badge>

                                    {isZero ? (
                                      <Badge
                                        variant="destructive"
                                        className="text-[10px] gap-1"
                                      >
                                        <AlertCircle className="h-2.5 w-2.5" />
                                        Out of Stock
                                      </Badge>
                                    ) : isLow ? (
                                      <Badge
                                        variant="secondary"
                                        className="text-[10px] gap-1 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                                      >
                                        <AlertTriangle className="h-2.5 w-2.5" />
                                        Low Stock ({v.stock})
                                      </Badge>
                                    ) : (
                                      <Badge
                                        variant="secondary"
                                        className="text-[10px] gap-1 bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                                      >
                                        <CheckCircle2 className="h-2.5 w-2.5" />
                                        Available
                                      </Badge>
                                    )}
                                  </div>

                                  <div className="flex flex-1 items-center gap-3">
                                    <div className="flex-1">
                                      <Input
                                        value={v.sku || ''}
                                        onChange={e =>
                                          updateVariant(
                                            v.originalIdx,
                                            'sku',
                                            e.target.value,
                                          )
                                        }
                                        placeholder="Variant SKU (optional)"
                                        className="h-8 text-xs font-mono"
                                      />
                                    </div>

                                    <div className="w-28 flex items-center gap-1.5">
                                      <Label className="text-xs text-muted-foreground shrink-0">
                                        Stock:
                                      </Label>
                                      <Input
                                        type="number"
                                        min="0"
                                        value={v.stock}
                                        onChange={e =>
                                          updateVariant(
                                            v.originalIdx,
                                            'stock',
                                            Math.max(
                                              0,
                                              parseInt(e.target.value) || 0,
                                            ),
                                          )
                                        }
                                        className={`h-8 text-xs font-bold tabular-nums text-center ${
                                          isZero
                                            ? 'border-destructive text-destructive font-bold'
                                            : ''
                                        }`}
                                      />
                                    </div>

                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                                      onClick={() =>
                                        removeVariant(v.originalIdx)
                                      }
                                      title="Delete Variant"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Add size directly to this color */}
                        <div className="p-2 bg-muted/20 border-t flex justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => addSingleVariant(color.name)}
                          >
                            <Plus className="h-3 w-3 mr-1" /> Add Size Row for{' '}
                            {color.name}
                          </Button>
                        </div>
                      </div>
                    ),
                  )}

                  {/* Orphaned variants (if any color was deleted or renamed) */}
                  {orphanedVariants.length > 0 && (
                    <div className="rounded-lg border border-dashed border-amber-300 p-3 bg-amber-50/20 space-y-2">
                      <div className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                        Other Variant Combinations ({orphanedVariants.length})
                      </div>
                      <div className="divide-y">
                        {orphanedVariants.map((v, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between py-2 text-xs"
                          >
                            <span className="font-semibold">
                              {v.color} / {v.size} — Stock: {v.stock}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-destructive"
                              onClick={() => removeVariant(v.originalIdx)}
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Flat Table View with Editable Color & Size Dropdowns */
                <div className="border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto max-h-105">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-muted/70 sticky top-0 z-10 text-muted-foreground uppercase tracking-wider font-semibold border-b">
                        <tr>
                          <th className="py-2.5 px-3 w-44">Color</th>
                          <th className="py-2.5 px-3 w-28">Size</th>
                          <th className="py-2.5 px-3">SKU (Barcode/Ref)</th>
                          <th className="py-2.5 px-3 w-32">Available Stock</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {variants.map((v, idx) => {
                          const isZero = Number(v.stock) === 0;

                          return (
                            <tr
                              key={idx}
                              className={`transition-colors ${isZero ? 'bg-destructive/3' : 'hover:bg-muted/30'}`}
                            >
                              <td className="py-2 px-3">
                                <Select
                                  value={v.color}
                                  onValueChange={val => {
                                    if (val) updateVariant(idx, 'color', val);
                                  }}
                                >
                                  <SelectTrigger className="h-8 text-xs font-medium">
                                    <SelectValue placeholder="Select color" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {colors.map((c, cIdx) => (
                                      <SelectItem key={cIdx} value={c.name}>
                                        <div className="flex items-center gap-2">
                                          <span
                                            className="w-3 h-3 rounded-full border border-black/20"
                                            style={{ backgroundColor: c.hex }}
                                          />
                                          <span>{c.name}</span>
                                        </div>
                                      </SelectItem>
                                    ))}
                                    {!colors.some(
                                      c =>
                                        c.name.toLowerCase() ===
                                        v.color.toLowerCase(),
                                    ) && (
                                      <SelectItem value={v.color}>
                                        {v.color}
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              </td>

                              <td className="py-2 px-3">
                                <Select
                                  value={v.size}
                                  onValueChange={val => {
                                    if (val) updateVariant(idx, 'size', val);
                                  }}
                                >
                                  <SelectTrigger className="h-8 text-xs font-mono font-semibold">
                                    <SelectValue placeholder="Select size" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {sizes.map((s, sIdx) => (
                                      <SelectItem key={sIdx} value={s}>
                                        {s}
                                      </SelectItem>
                                    ))}
                                    {!sizes.includes(v.size) && (
                                      <SelectItem value={v.size}>
                                        {v.size}
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              </td>

                              <td className="py-2 px-3">
                                <Input
                                  value={v.sku || ''}
                                  onChange={e =>
                                    updateVariant(idx, 'sku', e.target.value)
                                  }
                                  placeholder="e.g. SHZ-01-IV-FS"
                                  className="h-8 text-xs font-mono"
                                />
                              </td>

                              <td className="py-2 px-3">
                                <Input
                                  type="number"
                                  min="0"
                                  value={v.stock}
                                  onChange={e =>
                                    updateVariant(
                                      idx,
                                      'stock',
                                      Math.max(
                                        0,
                                        parseInt(e.target.value) || 0,
                                      ),
                                    )
                                  }
                                  className={`h-8 text-xs font-semibold tabular-nums ${
                                    isZero
                                      ? 'border-destructive text-destructive'
                                      : ''
                                  }`}
                                />
                              </td>

                              <td className="py-2 px-3 text-right">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  onClick={() => removeVariant(idx)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => addSingleVariant()}
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Single Variant
                Combination
              </Button>
            </CardContent>
          </Card>

          {/* Dynamic Size Guide & Measurements */}
          <SizeChartEditor
            value={sizeChart}
            onChange={setSizeChart}
            productTitle={title}
            availableProductSizes={sizes}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Organization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Gender *</Label>
                <Select
                  value={gender}
                  onValueChange={val => {
                    if (val) setGender(val);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    {genders.map(g => (
                      <SelectItem key={g} value={g}>
                        {g.charAt(0).toUpperCase() + g.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Category *</Label>
                <Select
                  value={category}
                  onValueChange={val => {
                    if (val) setCategory(val);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map(c => (
                      <SelectItem key={c} value={c}>
                        {c
                          .split('-')
                          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                          .join(' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Collections</Label>
                <TagInput
                  value={collections}
                  onChange={setCollections}
                  placeholder="e.g. new-arrival, best-seller"
                />
              </div>

              <div className="space-y-2">
                <Label>Tags</Label>
                <TagInput
                  value={tags}
                  onChange={setTags}
                  placeholder="e.g. denim, slim-fit, cotton"
                />
              </div>
            </CardContent>
          </Card>

          {/* Inventory & Status Sidebar */}
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Inventory Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="stock">Total Product Stock</Label>
                  {hasVariants && (
                    <span className="text-[11px] text-muted-foreground">
                      (Auto-synced from variants)
                    </span>
                  )}
                </div>
                <Input
                  id="stock"
                  type="number"
                  placeholder="e.g. 50"
                  value={effectiveTotalStock}
                  onChange={e =>
                    setStock(Math.max(0, parseInt(e.target.value) || 0))
                  }
                  disabled={hasVariants}
                  className="font-bold tabular-nums"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="costPrice">Cost Price (TK)</Label>
                <Input
                  id="costPrice"
                  type="number"
                  placeholder="e.g. 1400"
                  value={costPrice}
                  onChange={e => setCostPrice(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lowStockThreshold">
                  Low Stock Alert Threshold
                </Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  value={lowStockThreshold}
                  onChange={e =>
                    setLowStockThreshold(parseInt(e.target.value) || 5)
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <div className="text-sm font-medium">
                    Publish to Storefront
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Make this product visible to customers
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={e => setIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Card */}
          <Card className="shadow-sm border-muted/60 bg-muted/20">
            <CardContent className="pt-6 space-y-3">
              <Button
                type="submit"
                className="w-full gap-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Product...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {mode === 'create' ? 'Create Product' : 'Save Changes'}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => router.push('/dashboard/products')}
              >
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

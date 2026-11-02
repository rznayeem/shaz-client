'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Loader2,
  Save,
  Sparkles,
  Link as LinkIcon,
  Eye,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
import { Badge } from '@/components/ui/badge';
import { ImageUpload } from '@/components/dashboard/image-upload';
import {
  createCategoryAction,
  updateCategoryAction,
  type CategoryItem,
} from '@/actions/categoryActions';

const PARENT_CATEGORIES = [
  'Men',
  'Women',
  'Kids Collection',
  'Accessories',
  'Footwear',
];

const PRESET_DEMO_IMAGES = [
  { label: 'Men Jeans', url: '/images/home/category/category-image-1.png' },
  {
    label: 'Men Formal Pant',
    url: '/images/home/category/category-image-2.png',
  },
  { label: 'Men Shirts', url: '/images/home/category/category-image-3.png' },
  { label: 'Men T-Shirt', url: '/images/home/category/category-image-4.png' },
  { label: 'Men Jacket', url: '/images/home/category/category-image-5.png' },
  { label: 'Men Hoodie', url: '/images/home/category/category-image-6.png' },
  {
    label: 'Women Dresses',
    url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop',
  },
  {
    label: 'Women Tops',
    url: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=600&auto=format&fit=crop',
  },
  {
    label: 'Women Skirts',
    url: 'https://images.unsplash.com/photo-1583496661160-c588c443c982?q=80&w=600&auto=format&fit=crop',
  },
  {
    label: 'Women Jeans',
    url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600&auto=format&fit=crop',
  },
  {
    label: 'Kids T-Shirts',
    url: 'https://images.unsplash.com/photo-1519238396246-880027f694db?q=80&w=600&auto=format&fit=crop',
  },
  {
    label: 'Kids Shorts',
    url: 'https://images.unsplash.com/photo-1611025531588-467472099cc2?q=80&w=600&auto=format&fit=crop',
  },
  {
    label: 'Kids Dresses',
    url: 'https://images.unsplash.com/photo-1621453267784-eb05e83954f9?q=80&w=600&auto=format&fit=crop',
  },
];

interface CategoryFormProps {
  category?: CategoryItem | null;
  mode: 'create' | 'edit';
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function CategoryForm({ category, mode }: CategoryFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState(category?.name || '');
  const [parentCategory, setParentCategory] = useState(
    category?.parentCategory || 'Men',
  );
  const [customParent, setCustomParent] = useState('');
  const [isCustomParent, setIsCustomParent] = useState(false);

  const [slug, setSlug] = useState(category?.slug || '');
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(
    Boolean(category?.slug),
  );

  const [link, setLink] = useState(category?.link || '');
  const [isLinkManuallyEdited, setIsLinkManuallyEdited] = useState(
    Boolean(category?.link),
  );

  const [image, setImage] = useState<string | null>(category?.image || null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [description, setDescription] = useState(category?.description || '');
  const [sortOrder, setSortOrder] = useState<number>(category?.sortOrder ?? 1);
  const [isActive, setIsActive] = useState<boolean>(category?.isActive ?? true);

  const activeParent = isCustomParent ? customParent : parentCategory;

  // Handle Name change and auto-suggest slug & link if not manually altered
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isSlugManuallyEdited) {
      const parentPrefix = slugify(activeParent);
      const namePart = slugify(val);
      setSlug(
        parentPrefix && namePart ? `${parentPrefix}-${namePart}` : namePart,
      );
    }
    if (!isLinkManuallyEdited) {
      const parentSegment = activeParent
        .toLowerCase()
        .replace(' collection', '')
        .trim();
      const slugVal = slugify(val);
      setLink(`/shop/${parentSegment || 'mens'}/${slugVal}`);
    }
  };

  const handleParentChange = (val: string | null) => {
    if (!val) return;
    if (val === 'custom') {
      setIsCustomParent(true);
    } else {
      setIsCustomParent(false);
      setParentCategory(val);
      if (!isSlugManuallyEdited && name) {
        setSlug(`${slugify(val)}-${slugify(name)}`);
      }
      if (!isLinkManuallyEdited && name) {
        const parentSegment = val
          .toLowerCase()
          .replace(' collection', '')
          .trim();
        setLink(`/shop/${parentSegment}/${slugify(name)}`);
      }
    }
  };

  const handleApplyPresetImage = (url: string) => {
    setImage(url);
    toast.success('Preset image applied!');
  };

  const handleApplyCustomImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImage(imageUrlInput.trim());
    setImageUrlInput('');
    toast.success('Image URL applied!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Category name is required.');
      return;
    }

    if (!slug.trim()) {
      toast.error('Category slug is required.');
      return;
    }

    const finalParent = isCustomParent ? customParent.trim() : parentCategory;
    if (!finalParent) {
      toast.error('Parent category/department is required.');
      return;
    }

    setIsLoading(true);

    const payload = {
      name: name.trim(),
      slug: slugify(slug),
      parentCategory: finalParent,
      image: image || '',
      link: link.trim() || `/shop/${slugify(finalParent)}/${slugify(name)}`,
      description: description.trim(),
      sortOrder: Number(sortOrder) || 0,
      isActive,
    };

    try {
      if (mode === 'create') {
        const res = await createCategoryAction(payload);
        if (res.success) {
          toast.success(res.message);
          router.push('/dashboard/categories');
          router.refresh();
        } else {
          toast.error(res.message);
        }
      } else if (mode === 'edit' && category?._id) {
        const res = await updateCategoryAction(category._id, payload);
        if (res.success) {
          toast.success(res.message);
          router.push('/dashboard/categories');
          router.refresh();
        } else {
          toast.error(res.message);
        }
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/categories"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {mode === 'create'
                ? 'Add New Category'
                : `Edit Category: ${category?.name}`}
            </h1>
            <p className="text-muted-foreground text-sm">
              {mode === 'create'
                ? 'Create a category to organize products and power your homepage tabs.'
                : 'Modify category details, imagery, order, and storefront links.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/categories"
            className={buttonVariants({ variant: 'outline' })}
          >
            Cancel
          </Link>
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {mode === 'create' ? 'Create Category' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Category Information</CardTitle>
              <CardDescription>
                Define the name, department group, and storefront routing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category Name */}
                <div className="space-y-2">
                  <Label htmlFor="category-name">Category Name *</Label>
                  <Input
                    id="category-name"
                    placeholder="e.g. Jeans, Panjabi, Dresses"
                    value={name}
                    onChange={e => handleNameChange(e.target.value)}
                    required
                  />
                </div>

                {/* Parent Category */}
                <div className="space-y-2">
                  <Label>Parent Category / Department *</Label>
                  <Select
                    value={isCustomParent ? 'custom' : parentCategory}
                    onValueChange={handleParentChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Parent Group" />
                    </SelectTrigger>
                    <SelectContent>
                      {PARENT_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">
                        + Custom Department
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {isCustomParent && (
                <div className="space-y-2 pt-1">
                  <Label htmlFor="custom-parent">
                    Custom Department Name *
                  </Label>
                  <Input
                    id="custom-parent"
                    placeholder="e.g. Winter Special, Footwear, Perfumes"
                    value={customParent}
                    onChange={e => {
                      setCustomParent(e.target.value);
                      if (!isSlugManuallyEdited && name) {
                        setSlug(`${slugify(e.target.value)}-${slugify(name)}`);
                      }
                    }}
                    required
                  />
                </div>
              )}

              {/* Slug and Target Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="category-slug">URL Slug *</Label>
                    <button
                      type="button"
                      onClick={() => {
                        const newSlug = `${slugify(activeParent)}-${slugify(name)}`;
                        setSlug(newSlug);
                        setIsSlugManuallyEdited(false);
                      }}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="h-3 w-3" /> Auto-generate
                    </button>
                  </div>
                  <Input
                    id="category-slug"
                    placeholder="mens-jeans"
                    value={slug}
                    onChange={e => {
                      setSlug(e.target.value);
                      setIsSlugManuallyEdited(true);
                    }}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="category-link">
                      Target Storefront Link
                    </Label>
                    <button
                      type="button"
                      onClick={() => {
                        const parentSeg = activeParent
                          .toLowerCase()
                          .replace(' collection', '')
                          .trim();
                        setLink(`/shop/${parentSeg}/${slugify(name)}`);
                        setIsLinkManuallyEdited(false);
                      }}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" /> Reset default
                    </button>
                  </div>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="category-link"
                      className="pl-9"
                      placeholder="/shop/mens/jeans"
                      value={link}
                      onChange={e => {
                        setLink(e.target.value);
                        setIsLinkManuallyEdited(true);
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 pt-2">
                <Label htmlFor="category-desc">Description (Optional)</Label>
                <Textarea
                  id="category-desc"
                  placeholder="Short description for SEO and category headers..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Media / Imagery */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Category Image</CardTitle>
              <CardDescription>
                This image appears in the homepage &quot;Shop By Category&quot;
                grid.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* S3 Image Upload */}
              <div className="space-y-2">
                <Label>Upload Image (S3)</Label>
                <ImageUpload
                  value={image}
                  onChange={setImage}
                  folder="shaz_categories"
                  label="Drop category photo here, or browse files"
                />
              </div>

              {/* Or Direct URL Input */}
              <div className="space-y-2">
                <Label htmlFor="direct-image-url">Or Enter Image URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="direct-image-url"
                    placeholder="https://images.unsplash.com/... or /images/home/category/..."
                    value={imageUrlInput}
                    onChange={e => setImageUrlInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleApplyCustomImageUrl}
                    disabled={!imageUrlInput.trim()}
                  >
                    Apply URL
                  </Button>
                </div>
              </div>

              {/* Quick Presets Picker */}
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-xs font-semibold uppercase text-muted-foreground">
                  Quick Demo Asset Presets:
                </Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_DEMO_IMAGES.map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleApplyPresetImage(preset.url)}
                      className="text-xs px-2.5 py-1 rounded-full border bg-muted/40 hover:bg-muted text-foreground transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Settings & Live Preview */}
        <div className="space-y-6">
          {/* Status & Priority */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status & Ordering</CardTitle>
              <CardDescription>
                Control visibility and display order.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sort-order">Sort Order (Tab Position)</Label>
                <Input
                  id="sort-order"
                  type="number"
                  min="0"
                  value={sortOrder}
                  onChange={e => setSortOrder(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Lower numbers appear first in the homepage category grid.
                </p>
              </div>

              <div className="pt-2 border-t space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Active Status</Label>
                    <p className="text-xs text-muted-foreground">
                      Visible on homepage and in navigation
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isActive ? 'bg-primary' : 'bg-muted'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isActive ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live Storefront Preview */}
          <Card className="overflow-hidden border-primary/20 shadow-sm">
            <CardHeader className="bg-muted/30 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" /> Storefront Preview
                </CardTitle>
                <Badge
                  variant={isActive ? 'default' : 'secondary'}
                  className="text-[10px]"
                >
                  {isActive ? 'Live' : 'Hidden'}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                How this category tile appears in &quot;Shop By Category&quot;
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 flex flex-col items-center">
              {/* Category Card Replica */}
              <div className="w-full max-w-65 group relative block overflow-hidden rounded-[10px] aspect-321/350 bg-gray-100 shadow-sm border border-gray-200">
                {image ? (
                  <Image
                    src={image}
                    alt={name || 'Category Preview'}
                    fill
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                    <Layers className="h-10 w-10 text-muted-foreground/40 mb-2" />
                    <span className="text-xs font-medium">
                      No Image Selected
                    </span>
                  </div>
                )}

                {/* Bottom Overlay Label */}
                <div className="absolute bottom-5 left-0 right-0 flex justify-center px-2">
                  <span className="bg-white/95 backdrop-blur-sm px-6 py-2 text-[13px] font-semibold tracking-normal text-center uppercase text-black rounded-sm shadow-sm">
                    {name || 'Category Name'}
                  </span>
                </div>

                {/* Department Tag */}
                <div className="absolute top-3 left-3">
                  <span className="bg-black/75 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded">
                    {activeParent}
                  </span>
                </div>
              </div>

              {/* Destination route hint */}
              <div className="mt-3 text-center">
                <p className="text-xs text-muted-foreground">
                  Links to:{' '}
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    {link ||
                      `/shop/${slugify(activeParent)}/${slugify(name || 'item')}`}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

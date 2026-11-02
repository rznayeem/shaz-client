'use client';

import { useState, useTransition, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Save,
  RotateCcw,
  Eye,
  Settings2,
  ExternalLink,
  Layers,
  ShoppingBag,
  Tag,
  FolderTree,
  ArrowRight,
  Clock,
  Palette,
  CheckCircle2,
  Check,
  AlertCircle,
  Copy,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ImageUpload } from '@/components/dashboard/image-upload';
import Hero from '@/components/pages/Home/Hero';
import {
  HeroConfigData,
  HeroSlide,
  HeroCategoryCard,
  DEFAULT_HERO_CLIENT_CONFIG,
} from '@/types/hero';
import {
  updateHeroConfigAction,
  resetHeroConfigAction,
} from '@/actions/heroActions';
import type { Product } from '@/types/product';
import type { CategoryItem } from '@/actions/categoryActions';

interface HeroManagerProps {
  initialConfig: HeroConfigData;
  products: Product[];
  categories: CategoryItem[];
}

export function HeroManager({
  initialConfig,
  products,
  categories,
}: HeroManagerProps) {
  const [config, setConfig] = useState<HeroConfigData>(
    initialConfig || DEFAULT_HERO_CLIENT_CONFIG,
  );
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [editorSection, setEditorSection] = useState<'slides' | 'categories' | 'settings'>('slides');
  const [isPending, startTransition] = useTransition();
  const [isResetting, setIsResetting] = useState(false);

  // Track if there are unsaved modifications
  const hasChanges = useMemo(() => {
    return JSON.stringify(config) !== JSON.stringify(initialConfig);
  }, [config, initialConfig]);

  // ─── Slide Handlers ─────────────────────────────────────────────
  const handleUpdateSlide = (index: number, updates: Partial<HeroSlide>) => {
    const updated = [...config.slides];
    updated[index] = { ...updated[index], ...updates };
    setConfig({ ...config, slides: updated });
  };

  const handleAddSlide = () => {
    if (config.slides.length >= 6) {
      toast.error('Maximum 6 slides allowed in the carousel');
      return;
    }
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      image: '/images/home/hero-image-1.png',
      title: 'NEW CURATED ESSENTIALS',
      subtitle: 'Exclusive seasonal drop engineered for everyday luxury',
      badge: 'New Drop',
      productSlug: products[0]?.slug || 'cotton-oxford-shirt',
      buttonText: 'Shop Now',
      price: products[0]?.price || 1990,
      originalPrice: products[0]?.originalPrice || 2400,
      isActive: true,
      sortOrder: config.slides.length,
    };
    setConfig({ ...config, slides: [...config.slides, newSlide] });
    toast.success('New carousel slide added');
  };

  const handleDeleteSlide = (index: number) => {
    if (config.slides.length <= 1) {
      toast.error('Carousel must have at least 1 slide');
      return;
    }
    const updated = config.slides.filter((_, i) => i !== index);
    setConfig({ ...config, slides: updated });
    toast.success('Slide removed');
  };

  const handleMoveSlide = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= config.slides.length) return;

    const updated = [...config.slides];
    const temp = updated[index];
    updated[index] = updated[newIndex];
    updated[newIndex] = temp;
    setConfig({ ...config, slides: updated });
  };

  // Quick autofill slide from store product
  const handleAutofillSlideFromProduct = (index: number, productSlug: string | null) => {
    if (!productSlug) return;
    const product = products.find(p => p.slug === productSlug);
    if (!product) return;

    handleUpdateSlide(index, {
      title: product.title.toUpperCase(),
      subtitle: `${product.category?.replace(/-/g, ' ')} · Handcrafted quality`.toUpperCase(),
      image: product.image,
      productSlug: product.slug,
      price: product.price,
      originalPrice: product.originalPrice || 0,
      badge: product.discount || (product.collections?.includes('new-arrival') ? 'New Arrival' : 'Featured'),
    });
    toast.success(`Autofilled slide with "${product.title}"`);
  };

  // ─── Category Card Handlers ─────────────────────────────────────
  const handleUpdateCard = (cardKey: 'card1' | 'card2', updates: Partial<HeroCategoryCard>) => {
    setConfig({
      ...config,
      [cardKey]: { ...config[cardKey], ...updates },
    });
  };

  const handleAutofillCardFromCategory = (cardKey: 'card1' | 'card2', categorySlug: string | null) => {
    if (!categorySlug) return;
    const category = categories.find(c => c.slug === categorySlug);
    if (!category) return;

    handleUpdateCard(cardKey, {
      title: category.name.toUpperCase(),
      subtitle: category.description || `Explore ${category.name} collection`,
      categorySlug: category.slug,
      link: `/shop/${category.slug}`,
      image: category.image || config[cardKey].image,
    });
    toast.success(`Autofilled card with category "${category.name}"`);
  };

  // ─── Save Changes ───────────────────────────────────────────────
  const handleSave = () => {
    startTransition(async () => {
      const res = await updateHeroConfigAction(config);
      if (res.success) {
        toast.success(res.message || 'Hero section updated & published!');
      } else {
        toast.error(res.message || 'Failed to save changes');
      }
    });
  };

  // ─── Reset Defaults ─────────────────────────────────────────────
  const handleReset = async () => {
    if (!confirm('Are you sure you want to reset the hero section to default demo presets?')) {
      return;
    }
    setIsResetting(true);
    const res = await resetHeroConfigAction();
    setIsResetting(false);
    if (res.success && res.data) {
      setConfig(res.data);
      toast.success('Hero section restored to factory defaults');
    } else {
      toast.error(res.message || 'Failed to reset configuration');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* ─── Header & Top Actions ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              Hero & Showcase Banners
            </h1>
            {hasChanges && (
              <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs font-mono">
                Unsaved Changes
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Configure homepage 3-product carousel, category banners, product links, and autoplay behavior.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="inline-flex rounded-lg border bg-card p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                activeTab === 'editor'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                activeTab === 'preview'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Live Preview
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={isPending || isResetting}
            className="text-xs gap-1.5 h-8.5 shadow-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
            Reset Defaults
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handleSave}
            disabled={isPending || !hasChanges}
            className="text-xs gap-1.5 h-8.5 shadow-xs font-semibold"
          >
            <Save className="h-3.5 w-3.5" />
            {isPending ? 'Publishing...' : 'Save & Publish'}
          </Button>
        </div>
      </div>

      {/* ─── LIVE PREVIEW TAB ─────────────────────────────────────── */}
      {activeTab === 'preview' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg border">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <span>
                Interactive Storefront Preview (changes reflected in real time before publishing)
              </span>
            </div>
            <Badge variant="outline" className="font-mono text-[11px]">
              {config.slides.filter(s => s.isActive !== false).length} Active Carousel Slides · 2 Category Cards
            </Badge>
          </div>

          <div className="border rounded-2xl p-4 bg-background shadow-lg overflow-hidden">
            <div className="scale-90 sm:scale-100 origin-top transform-gpu">
              <Hero config={config} />
            </div>
          </div>
        </div>
      )}

      {/* ─── EDITOR TAB ───────────────────────────────────────────── */}
      {activeTab === 'editor' && (
        <div className="space-y-6">
          {/* Section Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b pb-3">
            <Button
              variant={editorSection === 'slides' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setEditorSection('slides')}
              className="text-xs gap-1.5 h-8.5"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Product Carousel Slides ({config.slides.length})
            </Button>
            <Button
              variant={editorSection === 'categories' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setEditorSection('categories')}
              className="text-xs gap-1.5 h-8.5"
            >
              <FolderTree className="h-3.5 w-3.5" />
              Category Cards (2 Banners)
            </Button>
            <Button
              variant={editorSection === 'settings' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setEditorSection('settings')}
              className="text-xs gap-1.5 h-8.5"
            >
              <Clock className="h-3.5 w-3.5" />
              Carousel & Appearance Settings
            </Button>
          </div>

          {/* ═════════════════════════════════════════════════════════ */}
          {/* 1. PRODUCT CAROUSEL SLIDES (MAIN LARGE CARD)             */}
          {/* ═════════════════════════════════════════════════════════ */}
          {editorSection === 'slides' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <ShoppingBag className="h-4 w-4 text-primary" />
                    Carousel Product Slides
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Each slide represents a featured product. When customers click &quot;Shop Now&quot;, they are redirected to that product&apos;s details page.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddSlide}
                  disabled={config.slides.length >= 6}
                  className="text-xs gap-1.5 h-8"
                >
                  <Plus className="h-3.5 w-3.5 text-primary" />
                  Add Slide ({config.slides.length}/6)
                </Button>
              </div>

              <div className="space-y-4">
                {config.slides.map((slide, idx) => (
                  <Card
                    key={slide.id || idx}
                    className={`shadow-xs border transition-all ${
                      slide.isActive !== false ? 'border-border/80' : 'opacity-60 border-dashed'
                    }`}
                  >
                    <CardHeader className="py-3 px-4 bg-muted/20 border-b">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold font-mono">
                            {idx + 1}
                          </span>
                          <div>
                            <span className="text-xs font-semibold text-foreground">
                              {slide.title || `Slide #${idx + 1}`}
                            </span>
                            <span className="text-[11px] text-muted-foreground ml-2">
                              ➔ /product/{slide.productSlug || '...'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* Move Up / Down */}
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            disabled={idx === 0}
                            onClick={() => handleMoveSlide(idx, 'up')}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          >
                            <MoveUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            disabled={idx === config.slides.length - 1}
                            onClick={() => handleMoveSlide(idx, 'down')}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          >
                            <MoveDown className="h-3.5 w-3.5" />
                          </Button>

                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => handleDeleteSlide(idx)}
                            className="h-7 w-7 text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 space-y-4">
                      {/* Autofill from store products */}
                      <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs">
                          <span className="font-semibold text-primary flex items-center gap-1">
                            <Sparkles className="h-3.5 w-3.5" />
                            Smart Autofill from Store Catalog
                          </span>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Select a product to instantly populate title, image, price, and target slug.
                          </p>
                        </div>

                        <div className="w-full sm:w-64 shrink-0">
                          <Select
                            value={slide.productSlug}
                            onValueChange={slug => {
                              if (slug) handleAutofillSlideFromProduct(idx, slug);
                            }}
                          >
                            <SelectTrigger className="h-8 text-xs bg-background">
                              <SelectValue placeholder="Pick a product..." />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {products.map(p => (
                                <SelectItem key={p.slug} value={p.slug} className="text-xs">
                                  {p.title} (৳{p.price})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Main Slide Form Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Image Upload Column */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-foreground">
                            Slide Banner Image <span className="text-rose-500">*</span>
                          </label>
                          <ImageUpload
                            value={slide.image}
                            onChange={url => handleUpdateSlide(idx, { image: url || '' })}
                            label="Upload product photo"
                            className="h-32"
                          />
                          <div className="pt-1">
                            <Input
                              value={slide.image}
                              onChange={e => handleUpdateSlide(idx, { image: e.target.value })}
                              placeholder="Or paste direct image URL"
                              className="text-xs h-7 font-mono"
                            />
                          </div>
                        </div>

                        {/* Title, Subtitle, Badge */}
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">
                              Slide Headline <span className="text-rose-500">*</span>
                            </label>
                            <Input
                              value={slide.title}
                              onChange={e => handleUpdateSlide(idx, { title: e.target.value })}
                              placeholder="DISCOVER A NEW LEVEL OF STYLE"
                              className="text-xs font-medium"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">
                              Subtitle / Tagline
                            </label>
                            <Input
                              value={slide.subtitle || ''}
                              onChange={e => handleUpdateSlide(idx, { subtitle: e.target.value })}
                              placeholder="Premium Handcrafted 100% Organic Cotton"
                              className="text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">
                              Promotional Badge
                            </label>
                            <Input
                              value={slide.badge || ''}
                              onChange={e => handleUpdateSlide(idx, { badge: e.target.value })}
                              placeholder="Signature Drop / Trending / 20% Off"
                              className="text-xs"
                            />
                          </div>
                        </div>

                        {/* Redirection Link, Price & Button */}
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                              <span>Target Product Slug</span>
                              <Link
                                href={`/product/${slide.productSlug}`}
                                target="_blank"
                                className="text-[11px] text-primary hover:underline flex items-center gap-1 font-normal"
                              >
                                Test Link <ExternalLink className="h-2.5 w-2.5" />
                              </Link>
                            </label>
                            <div className="flex items-center">
                              <span className="text-xs bg-muted px-2 py-1.5 border border-r-0 rounded-l-md text-muted-foreground select-none">
                                /product/
                              </span>
                              <Input
                                value={slide.productSlug}
                                onChange={e => handleUpdateSlide(idx, { productSlug: e.target.value })}
                                placeholder="cotton-oxford-shirt"
                                className="text-xs rounded-l-none font-mono"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-xs font-semibold text-foreground">
                                Current Price (৳)
                              </label>
                              <Input
                                type="number"
                                value={slide.price || ''}
                                onChange={e => handleUpdateSlide(idx, { price: Number(e.target.value) })}
                                placeholder="2450"
                                className="text-xs tabular-nums"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-semibold text-foreground">
                                Original Price (৳)
                              </label>
                              <Input
                                type="number"
                                value={slide.originalPrice || ''}
                                onChange={e => handleUpdateSlide(idx, { originalPrice: Number(e.target.value) })}
                                placeholder="2850"
                                className="text-xs tabular-nums"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">
                              Button Label
                            </label>
                            <Input
                              value={slide.buttonText || 'Shop Now'}
                              onChange={e => handleUpdateSlide(idx, { buttonText: e.target.value })}
                              placeholder="Shop Now"
                              className="text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* ═════════════════════════════════════════════════════════ */}
          {/* 2. CATEGORY CARDS (RIGHT COLUMN BANNERS)                  */}
          {/* ═════════════════════════════════════════════════════════ */}
          {editorSection === 'categories' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <FolderTree className="h-4 w-4 text-primary" />
                  Category Discovery Banners
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  The two stacked category cards on the right side of the hero section. Clicking &quot;Shop Now&quot; navigates directly to the shop filtered by that category.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Card 1: Top Right */}
                <Card className="shadow-xs border border-border/80">
                  <CardHeader className="py-3 px-4 bg-muted/20 border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs font-mono font-bold">
                          Card #1
                        </Badge>
                        <span className="text-xs font-semibold text-foreground">
                          Top Right Category Banner
                        </span>
                      </div>
                      <Link
                        href={config.card1.link || `/shop/${config.card1.categorySlug}`}
                        target="_blank"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        Preview <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3.5">
                    {/* Autofill selector */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-primary flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Autofill from Store Categories
                      </label>
                      <Select
                        value={config.card1.categorySlug}
                        onValueChange={slug => {
                          if (slug) handleAutofillCardFromCategory('card1', slug);
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs bg-background">
                          <SelectValue placeholder="Choose a category..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {categories.map(c => (
                            <SelectItem key={c.slug} value={c.slug} className="text-xs">
                              {c.name} ({c.slug})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Category Banner Image
                      </label>
                      <ImageUpload
                        value={config.card1.image}
                        onChange={url => handleUpdateCard('card1', { image: url || '' })}
                        label="Upload category photo"
                        className="h-28"
                      />
                      <Input
                        value={config.card1.image}
                        onChange={e => handleUpdateCard('card1', { image: e.target.value })}
                        placeholder="Direct image URL"
                        className="text-xs h-7 font-mono mt-1"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Title (supports multi-line)
                      </label>
                      <Input
                        value={config.card1.title}
                        onChange={e => handleUpdateCard('card1', { title: e.target.value })}
                        placeholder="NEW\nARRIVAL"
                        className="text-xs font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Subtitle
                      </label>
                      <Input
                        value={config.card1.subtitle || ''}
                        onChange={e => handleUpdateCard('card1', { subtitle: e.target.value })}
                        placeholder="Fresh silhouettes for the upcoming season"
                        className="text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                          Badge Tag
                        </label>
                        <Input
                          value={config.card1.badge || ''}
                          onChange={e => handleUpdateCard('card1', { badge: e.target.value })}
                          placeholder="Trending"
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                          Button Text
                        </label>
                        <Input
                          value={config.card1.buttonText || 'Shop Now'}
                          onChange={e => handleUpdateCard('card1', { buttonText: e.target.value })}
                          placeholder="Shop Now"
                          className="text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Target Shop Route
                      </label>
                      <div className="flex items-center">
                        <span className="text-xs bg-muted px-2 py-1.5 border border-r-0 rounded-l-md text-muted-foreground select-none">
                          /shop/
                        </span>
                        <Input
                          value={config.card1.categorySlug}
                          onChange={e =>
                            handleUpdateCard('card1', {
                              categorySlug: e.target.value,
                              link: `/shop/${e.target.value}`,
                            })
                          }
                          placeholder="new-arrival"
                          className="text-xs rounded-l-none font-mono"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Card 2: Bottom Right */}
                <Card className="shadow-xs border border-border/80">
                  <CardHeader className="py-3 px-4 bg-muted/20 border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs font-mono font-bold">
                          Card #2
                        </Badge>
                        <span className="text-xs font-semibold text-foreground">
                          Bottom Right Category Banner
                        </span>
                      </div>
                      <Link
                        href={config.card2.link || `/shop/${config.card2.categorySlug}`}
                        target="_blank"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        Preview <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3.5">
                    {/* Autofill selector */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-primary flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Autofill from Store Categories
                      </label>
                      <Select
                        value={config.card2.categorySlug}
                        onValueChange={slug => {
                          if (slug) handleAutofillCardFromCategory('card2', slug);
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs bg-background">
                          <SelectValue placeholder="Choose a category..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {categories.map(c => (
                            <SelectItem key={c.slug} value={c.slug} className="text-xs">
                              {c.name} ({c.slug})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Category Banner Image
                      </label>
                      <ImageUpload
                        value={config.card2.image}
                        onChange={url => handleUpdateCard('card2', { image: url || '' })}
                        label="Upload category photo"
                        className="h-28"
                      />
                      <Input
                        value={config.card2.image}
                        onChange={e => handleUpdateCard('card2', { image: e.target.value })}
                        placeholder="Direct image URL"
                        className="text-xs h-7 font-mono mt-1"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Title (supports multi-line)
                      </label>
                      <Input
                        value={config.card2.title}
                        onChange={e => handleUpdateCard('card2', { title: e.target.value })}
                        placeholder="WOMAN\nCOLLECTION"
                        className="text-xs font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Subtitle
                      </label>
                      <Input
                        value={config.card2.subtitle || ''}
                        onChange={e => handleUpdateCard('card2', { subtitle: e.target.value })}
                        placeholder="Hand-tailored aesthetics for modern women"
                        className="text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                          Badge Tag
                        </label>
                        <Input
                          value={config.card2.badge || ''}
                          onChange={e => handleUpdateCard('card2', { badge: e.target.value })}
                          placeholder="Exclusive"
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                          Button Text
                        </label>
                        <Input
                          value={config.card2.buttonText || 'Shop Now'}
                          onChange={e => handleUpdateCard('card2', { buttonText: e.target.value })}
                          placeholder="Shop Now"
                          className="text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">
                        Target Shop Route
                      </label>
                      <div className="flex items-center">
                        <span className="text-xs bg-muted px-2 py-1.5 border border-r-0 rounded-l-md text-muted-foreground select-none">
                          /shop/
                        </span>
                        <Input
                          value={config.card2.categorySlug}
                          onChange={e =>
                            handleUpdateCard('card2', {
                              categorySlug: e.target.value,
                              link: `/shop/${e.target.value}`,
                            })
                          }
                          placeholder="womens"
                          className="text-xs rounded-l-none font-mono"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* ═════════════════════════════════════════════════════════ */}
          {/* 3. SETTINGS & APPEARANCE                                  */}
          {/* ═════════════════════════════════════════════════════════ */}
          {editorSection === 'settings' && (
            <Card className="shadow-xs border-border/80">
              <CardHeader className="py-4 px-5 border-b">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Hero Carousel Motion & Display Preferences
                </CardTitle>
                <CardDescription className="text-xs">
                  Fine-tune rotation interval, overlay intensity, and promotional badge visibility.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Autoplay toggle */}
                  <div className="space-y-2 border rounded-xl p-4 bg-muted/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          Automatic Slide Rotation
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Automatically cycle through product slides every few seconds (pauses when user hovers).
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.autoplay}
                        onChange={e => setConfig({ ...config, autoplay: e.target.checked })}
                        className="h-4 w-4 rounded-sm border-gray-300 text-primary focus:ring-primary accent-primary cursor-pointer"
                      />
                    </div>

                    {config.autoplay && (
                      <div className="pt-3 border-t mt-3 space-y-1.5">
                        <label className="text-xs font-medium text-foreground flex items-center justify-between">
                          <span>Rotation Delay</span>
                          <span className="font-mono text-primary font-bold">
                            {(config.autoplayInterval || 5000) / 1000} seconds
                          </span>
                        </label>
                        <Select
                          value={String(config.autoplayInterval || 5000)}
                          onValueChange={val => val && setConfig({ ...config, autoplayInterval: Number(val) })}
                        >
                          <SelectTrigger className="h-8 text-xs bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="3000" className="text-xs">3 seconds (Fast)</SelectItem>
                            <SelectItem value="5000" className="text-xs">5 seconds (Recommended)</SelectItem>
                            <SelectItem value="7000" className="text-xs">7 seconds (Relaxed)</SelectItem>
                            <SelectItem value="10000" className="text-xs">10 seconds (Slow)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>

                  {/* Badges visibility */}
                  <div className="space-y-2 border rounded-xl p-4 bg-muted/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          Promotional Badges Display
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Display pill badges (e.g., &quot;Signature Drop&quot;, &quot;Trending&quot;) over carousel and category banners.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.enableBadges}
                        onChange={e => setConfig({ ...config, enableBadges: e.target.checked })}
                        className="h-4 w-4 rounded-sm border-gray-300 text-primary focus:ring-primary accent-primary cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Gradient Overlay Opacity */}
                  <div className="space-y-2 border rounded-xl p-4 bg-muted/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          Editorial Gradient Contrast
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Controls the left-side text contrast overlay over photography.
                        </p>
                      </div>
                      <span className="font-mono text-primary font-bold text-xs">
                        {config.overlayOpacity || 85}%
                      </span>
                    </div>

                    <div className="pt-2">
                      <Select
                        value={String(config.overlayOpacity || 85)}
                        onValueChange={val => val && setConfig({ ...config, overlayOpacity: Number(val) })}
                      >
                        <SelectTrigger className="h-8 text-xs bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="65" className="text-xs">65% (Lighter / Photo focused)</SelectItem>
                          <SelectItem value="75" className="text-xs">75% (Balanced)</SelectItem>
                          <SelectItem value="85" className="text-xs">85% (Recommended for readability)</SelectItem>
                          <SelectItem value="95" className="text-xs">95% (High Contrast)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

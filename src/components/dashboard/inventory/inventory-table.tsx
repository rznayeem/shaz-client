'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Search, SlidersHorizontal, PackagePlus, ChevronDown, ChevronRight, Layers, Plus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { StockAdjustmentDialog } from './stock-adjustment-dialog';

interface InventoryProduct {
  _id: string;
  title: string;
  slug: string;
  sku?: string;
  image?: string;
  stock: number;
  costPrice?: number;
  lowStockThreshold?: number;
  price: number;
  category: string;
  gender: string;
  isPublished?: boolean;
  variants?: {
    color: string;
    size: string;
    stock: number;
    sku?: string;
  }[];
}

interface InventoryTableProps {
  products: InventoryProduct[];
}

type StockFilter = 'all' | 'low' | 'out' | 'healthy' | 'variant_out';

export function InventoryTable({ products }: InventoryTableProps) {
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [adjustProduct, setAdjustProduct] = useState<InventoryProduct | null>(
    null,
  );
  const [adjustVariant, setAdjustVariant] = useState<{
    color: string;
    size: string;
  } | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getStockStatus = (product: InventoryProduct) => {
    if (product.stock === 0) return 'out_of_stock';
    const threshold = product.lowStockThreshold ?? 5;
    if (product.stock <= threshold) return 'low_stock';
    return 'in_stock';
  };

  const hasVariantOutOfStock = (product: InventoryProduct) => {
    return (
      product.variants &&
      product.variants.length > 0 &&
      product.variants.some(v => v.stock === 0)
    );
  };

  const filtered = products.filter(product => {
    const matchesSearch =
      product.title.toLowerCase().includes(search.toLowerCase()) ||
      (product.sku || '').toLowerCase().includes(search.toLowerCase()) ||
      (product.variants || []).some(v =>
        (v.sku || '').toLowerCase().includes(search.toLowerCase()) ||
        v.color.toLowerCase().includes(search.toLowerCase()) ||
        v.size.toLowerCase().includes(search.toLowerCase())
      );

    const status = getStockStatus(product);
    const matchesFilter =
      stockFilter === 'all' ||
      (stockFilter === 'low' && status === 'low_stock') ||
      (stockFilter === 'out' && status === 'out_of_stock') ||
      (stockFilter === 'healthy' && status === 'in_stock') ||
      (stockFilter === 'variant_out' && hasVariantOutOfStock(product));

    return matchesSearch && matchesFilter;
  });

  const stockBadge = (product: InventoryProduct) => {
    const status = getStockStatus(product);
    if (status === 'out_of_stock') {
      return (
        <Badge variant="destructive" className="text-xs">
          Out of Stock
        </Badge>
      );
    }
    if (status === 'low_stock') {
      return (
        <Badge
          variant="secondary"
          className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800"
        >
          Low Stock
        </Badge>
      );
    }
    return (
      <Badge
        variant="secondary"
        className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800"
      >
        In Stock
      </Badge>
    );
  };

  const formatCurrency = (value: number) => {
    return `৳${value.toLocaleString('en-IN')}`;
  };

  const handleOpenAdjustment = (
    product: InventoryProduct,
    variant?: { color: string; size: string },
  ) => {
    setAdjustProduct(product);
    setAdjustVariant(variant || null);
  };

  return (
    <>
      {/* Filters Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by product, SKU, color or size..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <Select
            value={stockFilter}
            onValueChange={v => {
              if (v) setStockFilter(v as StockFilter);
            }}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by stock" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Products</SelectItem>
              <SelectItem value="healthy">In Stock (Healthy)</SelectItem>
              <SelectItem value="low">Low Stock</SelectItem>
              <SelectItem value="out">Out of Stock</SelectItem>
              <SelectItem value="variant_out">Variants with 0 Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8"></TableHead>
              <TableHead className="w-10">#</TableHead>
              <TableHead className="w-14">Image</TableHead>
              <TableHead>Product / Variant Breakdown</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-right">Total Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Sell Price</TableHead>
              <TableHead className="text-right">Cost Price</TableHead>
              <TableHead className="text-right">Margin</TableHead>
              <TableHead className="text-right">Stock Value</TableHead>
              <TableHead className="text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} className="text-center h-24">
                  <p className="text-muted-foreground text-sm">
                    {search || stockFilter !== 'all'
                      ? 'No products match your filters.'
                      : 'No products in inventory.'}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((product, index) => {
                const margin = product.costPrice
                  ? Math.round(
                      ((product.price - product.costPrice) / product.price) *
                        100,
                    )
                  : null;
                const stockValue = product.stock * (product.costPrice || 0);
                const hasVariants = Boolean(
                  product.variants && product.variants.length > 0,
                );
                const isExpanded = expandedRows.has(product._id);
                const outOfStockVariantCount =
                  product.variants?.filter(v => v.stock === 0).length || 0;

                return (
                  <TableRowGroup key={product._id}>
                    <TableRow
                      className={
                        product.stock === 0
                          ? 'bg-destructive/3'
                          : isExpanded
                            ? 'bg-muted/30'
                            : ''
                      }
                    >
                      <TableCell className="p-2 text-center">
                        {hasVariants ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-foreground"
                            onClick={() => toggleRow(product._id)}
                            title={
                              isExpanded
                                ? 'Collapse variant breakdown'
                                : 'Expand variant breakdown'
                            }
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="relative h-9 w-9 overflow-hidden rounded-md bg-muted">
                          {product.image && (
                            <Image
                              src={product.image}
                              alt={product.title}
                              fill
                              className="object-cover"
                              sizes="36px"
                            />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium max-w-72 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-semibold">
                            {product.title}
                          </span>
                          {hasVariants && (
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-1.5 py-0 h-4.5 cursor-pointer font-normal ${
                                outOfStockVariantCount > 0
                                  ? 'border-destructive/40 text-destructive bg-destructive/5'
                                  : 'text-muted-foreground'
                              }`}
                              onClick={() => toggleRow(product._id)}
                            >
                              <Layers className="h-2.5 w-2.5 mr-1" />
                              {product.variants!.length} var
                              {outOfStockVariantCount > 0 &&
                                ` (${outOfStockVariantCount} out)`}
                            </Badge>
                          )}
                        </div>

                        {/* Interactive Variant Pill Matrix */}
                        {hasVariants && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {product.variants!.map((v, i) => {
                              const isZero = v.stock === 0;
                              const isLow =
                                v.stock > 0 &&
                                v.stock <= (product.lowStockThreshold ?? 5);

                              return (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() =>
                                    handleOpenAdjustment(product, {
                                      color: v.color,
                                      size: v.size,
                                    })
                                  }
                                  className={`inline-flex items-center px-1.5 py-0.5 text-[10px] rounded border font-mono transition-all cursor-pointer hover:ring-2 hover:ring-primary/40 ${
                                    isZero
                                      ? 'bg-destructive/10 text-destructive border-destructive/30 font-semibold'
                                      : isLow
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-300'
                                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                                  }`}
                                  title={`Click to adjust stock for ${v.color} / ${v.size} (Current: ${v.stock} units)`}
                                >
                                  {v.color.slice(0, 3)}/{v.size}: {v.stock}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {product.sku || '—'}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {product.stock}
                      </TableCell>
                      <TableCell>{stockBadge(product)}</TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {formatCurrency(product.price)}
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                        {product.costPrice
                          ? formatCurrency(product.costPrice)
                          : '—'}
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {margin !== null ? (
                          <span
                            className={
                              margin >= 30
                                ? 'text-green-600 dark:text-green-400'
                                : margin >= 15
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-red-600 dark:text-red-400'
                            }
                          >
                            {margin}%
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                        {stockValue > 0 ? formatCurrency(stockValue) : '—'}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs gap-1"
                          onClick={() => handleOpenAdjustment(product)}
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          Adjust
                        </Button>
                      </TableCell>
                    </TableRow>

                    {/* Expandable Variant Breakdown Sub-Row */}
                    {hasVariants && isExpanded && (
                      <TableRow className="bg-muted/20 hover:bg-muted/20 border-b-2">
                        <TableCell colSpan={12} className="py-3 px-8">
                          <div className="rounded-lg border bg-background p-3 shadow-xs space-y-2">
                            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground border-b pb-2">
                              <span className="flex items-center gap-1.5 text-foreground font-medium">
                                <Layers className="h-3.5 w-3.5 text-primary" />
                                Individual Variant Breakdown for &ldquo;{product.title}&rdquo;
                              </span>
                              <span>
                                {product.variants!.length} variant combinations
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-1">
                              {product.variants!.map((v, i) => {
                                const isZero = v.stock === 0;
                                const isLow =
                                  v.stock > 0 &&
                                  v.stock <= (product.lowStockThreshold ?? 5);

                                return (
                                  <div
                                    key={i}
                                    className={`flex items-center justify-between p-2 rounded-md border text-xs transition-colors ${
                                      isZero
                                        ? 'border-destructive/30 bg-destructive/5'
                                        : isLow
                                          ? 'border-amber-300 bg-amber-50/50 dark:bg-amber-950/20'
                                          : 'border-border bg-card'
                                    }`}
                                  >
                                    <div className="space-y-0.5">
                                      <div className="font-semibold text-foreground flex items-center gap-1.5">
                                        <span>{v.color}</span>
                                        <span className="text-muted-foreground">/</span>
                                        <Badge
                                          variant="secondary"
                                          className="text-[10px] px-1 h-4 font-mono font-bold"
                                        >
                                          {v.size}
                                        </Badge>
                                      </div>
                                      <div className="text-[11px] font-mono text-muted-foreground">
                                        {v.sku || 'No SKU'}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <div className="text-right">
                                        <div
                                          className={`font-bold tabular-nums text-sm ${
                                            isZero
                                              ? 'text-destructive'
                                              : isLow
                                                ? 'text-amber-600 dark:text-amber-400'
                                                : 'text-foreground'
                                          }`}
                                        >
                                          {v.stock}
                                        </div>
                                        <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium">
                                          {isZero
                                            ? 'Out'
                                            : isLow
                                              ? 'Low'
                                              : 'In Stock'}
                                        </div>
                                      </div>

                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 px-2 text-[11px] gap-1 hover:border-primary hover:text-primary cursor-pointer"
                                        onClick={() =>
                                          handleOpenAdjustment(product, {
                                            color: v.color,
                                            size: v.size,
                                          })
                                        }
                                        title={`Restock ${v.color} / ${v.size}`}
                                      >
                                        <Plus className="h-3 w-3" />
                                        Restock
                                      </Button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableRowGroup>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Summary Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span>
          Showing {filtered.length} of {products.length} products
        </span>
        <span>
          Total Stock:{' '}
          <span className="font-medium text-foreground">
            {filtered.reduce((sum, p) => sum + p.stock, 0)} units
          </span>
        </span>
      </div>

      {/* Stock Adjustment Dialog */}
      <StockAdjustmentDialog
        open={!!adjustProduct}
        onOpenChange={open => {
          if (!open) {
            setAdjustProduct(null);
            setAdjustVariant(null);
          }
        }}
        product={adjustProduct}
        initialColor={adjustVariant?.color}
        initialSize={adjustVariant?.size}
      />
    </>
  );
}

// Simple fragment wrapper for clean React keying with expandable rows
function TableRowGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

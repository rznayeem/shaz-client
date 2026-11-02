'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { adjustStockAction } from '@/actions/inventoryActions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Minus, Zap, ArrowRight, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

interface StockAdjustmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: {
    _id: string;
    title: string;
    stock: number;
    sku?: string;
    variants?: {
      color: string;
      size: string;
      stock: number;
      sku?: string;
    }[];
  } | null;
  initialColor?: string;
  initialSize?: string;
}

const ADJUSTMENT_REASONS = [
  { value: 'restock', label: 'Restock / New Shipment' },
  { value: 'damaged', label: 'Damaged / Defective Items' },
  { value: 'physical_count', label: 'Physical Count Correction' },
  { value: 'returned_to_supplier', label: 'Returned to Supplier' },
  { value: 'promotional', label: 'Promotional / Gift' },
  { value: 'theft_loss', label: 'Theft / Loss' },
  { value: 'other', label: 'Other' },
];

const PRESETS = [5, 10, 20, 50, 100];

export function StockAdjustmentDialog({
  open,
  onOpenChange,
  product,
  initialColor,
  initialSize,
}: StockAdjustmentDialogProps) {
  const [selectedVariantIndex, setSelectedVariantIndex] =
    useState<string>('all');
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('restock');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync initial color / size selection when opened
  useEffect(() => {
    if (open && product) {
      if (initialColor && initialSize && product.variants && product.variants.length > 0) {
        const foundIdx = product.variants.findIndex(
          v =>
            v.color.trim().toLowerCase() === initialColor.trim().toLowerCase() &&
            v.size.trim().toLowerCase() === initialSize.trim().toLowerCase(),
        );
        if (foundIdx !== -1) {
          setSelectedVariantIndex(String(foundIdx));
          return;
        }
      }
      setSelectedVariantIndex('all');
    }
  }, [open, product, initialColor, initialSize]);

  const resetForm = () => {
    setSelectedVariantIndex('all');
    setMode('add');
    setQuantity('');
    setReason('restock');
    setNote('');
  };

  const selectedVariant =
    product?.variants && selectedVariantIndex !== 'all'
      ? product.variants[parseInt(selectedVariantIndex)]
      : null;

  const currentTargetStock = selectedVariant
    ? selectedVariant.stock
    : product?.stock || 0;

  const handlePresetClick = (amount: number) => {
    setMode('add');
    setQuantity(String(amount));
    if (!reason || reason === 'damaged' || reason === 'theft_loss') {
      setReason('restock');
    }
  };

  const handleSubmit = async () => {
    if (!product || !quantity || !reason) return;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    if (mode === 'remove' && qty > currentTargetStock) {
      toast.error(
        `Cannot remove ${qty} units. Only ${currentTargetStock} in stock.`,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const adjustment = mode === 'add' ? qty : -qty;
      const reasonLabel =
        ADJUSTMENT_REASONS.find(r => r.value === reason)?.label || reason;
      const res = await adjustStockAction({
        productId: product._id,
        adjustment,
        reason: reasonLabel,
        note: note || undefined,
        color: selectedVariant ? selectedVariant.color : undefined,
        size: selectedVariant ? selectedVariant.size : undefined,
      });

      if (res.success) {
        const variantSuffix = selectedVariant
          ? ` for variant (${selectedVariant.color} / ${selectedVariant.size})`
          : '';
        toast.success(
          `Stock ${mode === 'add' ? 'increased' : 'decreased'} by ${qty} units${variantSuffix}`,
        );
        resetForm();
        onOpenChange(false);
      } else {
        toast.error(res.message || 'Failed to adjust stock');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const delta = mode === 'add' ? parseInt(quantity) || 0 : -(parseInt(quantity) || 0);
  const newTargetStock = Math.max(0, currentTargetStock + delta);
  const newTotalProductStock = Math.max(0, (product?.stock || 0) + delta);

  return (
    <Dialog
      open={open}
      onOpenChange={v => {
        if (!v) resetForm();
        onOpenChange(v);
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Adjust Inventory Stock
          </DialogTitle>
          <DialogDescription>
            {product ? (
              <>
                Targeting inventory for{' '}
                <span className="font-semibold text-foreground">
                  {product.title}
                </span>
              </>
            ) : (
              'Select a product to adjust stock'
            )}
          </DialogDescription>
        </DialogHeader>

        {product && (
          <div className="space-y-4 py-2">
            {/* Variant Target Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Inventory Target
                  </Label>
                  {selectedVariantIndex !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedVariantIndex('all')}
                      className="text-xs text-primary hover:underline"
                    >
                      Switch to Entire Product
                    </button>
                  )}
                </div>
                <Select
                  value={selectedVariantIndex}
                  onValueChange={v => {
                    if (v) setSelectedVariantIndex(v);
                  }}
                >
                  <SelectTrigger className="font-medium">
                    <SelectValue placeholder="Select target variant" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    <SelectItem value="all">
                      Entire Product (Overall Stock: {product.stock})
                    </SelectItem>
                    {product.variants.map((v, i) => (
                      <SelectItem key={i} value={String(i)}>
                        {v.color} / {v.size} — Stock: {v.stock}
                        {v.sku ? ` (${v.sku})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Target Status Card */}
            <div className="rounded-lg border p-3 bg-muted/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedVariant ? 'Selected Variant' : 'Inventory Scope'}
                </span>
                {selectedVariant ? (
                  selectedVariant.stock === 0 ? (
                    <Badge variant="destructive" className="text-[11px] gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Out of Stock
                    </Badge>
                  ) : selectedVariant.stock <= 5 ? (
                    <Badge variant="secondary" className="text-[11px] gap-1 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                      <AlertTriangle className="h-3 w-3" />
                      Low Stock ({selectedVariant.stock})
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[11px] gap-1 bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                      <CheckCircle2 className="h-3 w-3" />
                      In Stock ({selectedVariant.stock})
                    </Badge>
                  )
                ) : (
                  <Badge variant="outline" className="text-[11px]">
                    Total: {product.stock} units
                  </Badge>
                )}
              </div>

              <div className="flex items-baseline justify-between">
                <div className="font-semibold text-sm">
                  {selectedVariant ? (
                    <span>
                      {selectedVariant.color} / Size {selectedVariant.size}
                      {selectedVariant.sku && (
                        <span className="ml-2 font-mono text-xs text-muted-foreground">
                          [{selectedVariant.sku}]
                        </span>
                      )}
                    </span>
                  ) : (
                    <span>All Variants Combined</span>
                  )}
                </div>
                <div className="text-xl font-bold tabular-nums">
                  {currentTargetStock}{' '}
                  <span className="text-xs font-normal text-muted-foreground">units</span>
                </div>
              </div>
            </div>

            {/* Add / Remove Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={mode === 'add' ? 'default' : 'outline'}
                className="w-full gap-1.5"
                onClick={() => {
                  setMode('add');
                  if (reason === 'damaged' || reason === 'theft_loss') {
                    setReason('restock');
                  }
                }}
              >
                <Plus className="h-4 w-4" />
                Add / Restock
              </Button>
              <Button
                type="button"
                variant={mode === 'remove' ? 'destructive' : 'outline'}
                className="w-full gap-1.5"
                onClick={() => {
                  setMode('remove');
                  if (reason === 'restock') {
                    setReason('damaged');
                  }
                }}
              >
                <Minus className="h-4 w-4" />
                Deduct / Remove
              </Button>
            </div>

            {/* Quick Restock Presets */}
            {mode === 'add' && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-muted-foreground">
                  Quick Restock Presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map(p => (
                    <Button
                      key={p}
                      type="button"
                      variant="outline"
                      size="sm"
                      className={`h-7 px-2.5 text-xs font-semibold ${
                        quantity === String(p)
                          ? 'border-primary bg-primary/10 text-primary'
                          : ''
                      }`}
                      onClick={() => handlePresetClick(p)}
                    >
                      +{p}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Input */}
            <div className="space-y-1.5">
              <Label htmlFor="adjustment-qty">Quantity to {mode === 'add' ? 'Add' : 'Deduct'}</Label>
              <Input
                id="adjustment-qty"
                type="number"
                min="1"
                max={mode === 'remove' ? currentTargetStock : undefined}
                placeholder="e.g. 25"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                className="text-base font-semibold"
              />
            </div>

            {/* Reason */}
            <div className="space-y-1.5">
              <Label>Reason for Adjustment</Label>
              <Select
                value={reason}
                onValueChange={v => {
                  if (v) setReason(v);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  {ADJUSTMENT_REASONS.map(r => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Note */}
            <div className="space-y-1.5">
              <Label htmlFor="adjustment-note">Internal Reference Note (optional)</Label>
              <Textarea
                id="adjustment-note"
                placeholder="e.g., PO #10842 shipment arrival or physical count adjustment"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
              />
            </div>

            {/* Live Stock Projection Preview */}
            {quantity && parseInt(quantity) > 0 && (
              <div className="rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3.5 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Projected Stock Changes
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {selectedVariant
                      ? `${selectedVariant.color} / ${selectedVariant.size}`
                      : 'Target Level'}
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-muted-foreground line-through">
                      {currentTargetStock}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-bold text-foreground">
                      {newTargetStock} units
                    </span>
                  </div>
                </div>

                {selectedVariant && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
                    <span className="text-muted-foreground">
                      Total Product Stock (All variants)
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-muted-foreground line-through">
                        {product.stock}
                      </span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      <span className="font-semibold text-primary">
                        {newTotalProductStock} units
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !quantity || !reason || parseInt(quantity) <= 0}
            variant={mode === 'remove' ? 'destructive' : 'default'}
          >
            {isSubmitting
              ? 'Saving Changes...'
              : `${mode === 'add' ? 'Confirm Restock' : 'Confirm Deduction'}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

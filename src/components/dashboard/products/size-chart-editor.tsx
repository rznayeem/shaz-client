'use client';

import React, { useState } from 'react';
import {
  Ruler,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  Eye,
  Check,
  HelpCircle,
  ArrowUpDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type {
  DynamicSizeChart,
  SizeChartMeasurementRow,
} from '@/types/productDetail';
import {
  COMMON_MEASUREMENT_POINTS,
  SIZE_CHART_PRESETS,
  normalizeSizeChart,
} from '@/lib/sizeChart';

interface SizeChartEditorProps {
  value: DynamicSizeChart | null;
  onChange: (chart: DynamicSizeChart | null) => void;
  productTitle?: string;
  availableProductSizes?: string[];
}

export function SizeChartEditor({
  value,
  onChange,
  productTitle = '',
  availableProductSizes = [],
}: SizeChartEditorProps) {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => {
    return Boolean(value && value.columns?.length > 0);
  });

  const [newColumnInput, setNewColumnInput] = useState('');
  const [showPreview, setShowPreview] = useState(true);

  // Normalize or fallback
  const chart: DynamicSizeChart = value || {
    title: productTitle ? `Size Guide - ${productTitle}` : 'Size Guide',
    columns:
      availableProductSizes.length > 0
        ? availableProductSizes
        : ['S', 'M', 'L', 'XL', 'XXL'],
    rows: [
      {
        point: '1/2 CHEST (IN)',
        values: {},
      },
      {
        point: 'BODY LENGTH (IN)',
        values: {},
      },
    ],
    unit: 'IN',
    notes: 'All measurements are in inches. Tolerance +/- 0.5 inch.',
  };

  const handleToggle = (enabled: boolean) => {
    setIsEnabled(enabled);
    if (!enabled) {
      onChange(null);
    } else {
      if (!value) {
        // Pre-fill with sensible defaults or first preset
        const preset = SIZE_CHART_PRESETS[0].chart;
        const initialChart: DynamicSizeChart = {
          ...preset,
          title: productTitle ? `Size Guide - ${productTitle}` : preset.title,
          columns:
            availableProductSizes.length > 0
              ? availableProductSizes
              : preset.columns,
        };
        onChange(initialChart);
      }
    }
  };

  const handleUpdate = (updated: Partial<DynamicSizeChart>) => {
    const nextChart: DynamicSizeChart = {
      ...chart,
      ...updated,
    };
    onChange(nextChart);
  };

  const applyPreset = (presetId: string) => {
    const found = SIZE_CHART_PRESETS.find(p => p.id === presetId);
    if (!found) return;

    const newChart: DynamicSizeChart = {
      ...found.chart,
      title: productTitle ? `Size Guide - ${productTitle}` : found.chart.title,
      // If product already has sizes, we can keep or match them
      columns: found.chart.columns,
    };
    onChange(newChart);
  };

  const syncColumnsWithProductSizes = () => {
    if (availableProductSizes.length === 0) return;
    handleUpdate({
      columns: availableProductSizes,
    });
  };

  const addColumn = () => {
    const col = newColumnInput.trim().toUpperCase();
    if (!col) return;
    if (!chart.columns.includes(col)) {
      handleUpdate({
        columns: [...chart.columns, col],
      });
    }
    setNewColumnInput('');
  };

  const removeColumn = (colToRemove: string) => {
    if (chart.columns.length <= 1) return;
    const nextColumns = chart.columns.filter(c => c !== colToRemove);
    // Also remove from row values
    const nextRows = chart.rows.map(row => {
      const nextValues = { ...row.values };
      delete nextValues[colToRemove];
      return { ...row, values: nextValues };
    });
    handleUpdate({
      columns: nextColumns,
      rows: nextRows,
    });
  };

  const addRow = (pointName?: string) => {
    const name = pointName || 'NEW MEASUREMENT (IN)';
    const newRow: SizeChartMeasurementRow = {
      point: name,
      values: {},
    };
    handleUpdate({
      rows: [...chart.rows, newRow],
    });
  };

  const updateRowPoint = (index: number, newPoint: string) => {
    const nextRows = [...chart.rows];
    nextRows[index] = { ...nextRows[index], point: newPoint };
    handleUpdate({ rows: nextRows });
  };

  const updateRowValue = (rowIndex: number, column: string, val: string) => {
    const nextRows = [...chart.rows];
    const currentRow = nextRows[rowIndex];
    nextRows[rowIndex] = {
      ...currentRow,
      values: {
        ...currentRow.values,
        [column]: val,
      },
    };
    handleUpdate({ rows: nextRows });
  };

  const removeRow = (index: number) => {
    const nextRows = chart.rows.filter((_, i) => i !== index);
    handleUpdate({ rows: nextRows });
  };

  const moveRow = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === chart.rows.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const nextRows = [...chart.rows];
    const temp = nextRows[index];
    nextRows[index] = nextRows[targetIndex];
    nextRows[targetIndex] = temp;
    handleUpdate({ rows: nextRows });
  };

  return (
    <Card className="shadow-sm border-muted/60 overflow-hidden">
      <CardHeader className="bg-muted/20 border-b border-border/40 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Ruler className="h-4 w-4 text-primary" />
              Size Guide & Measurements
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Define product-specific size specifications (e.g. Chest, Length
              for T-shirts or Waist, Length for Pants)
            </CardDescription>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={e => handleToggle(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              <span className="ml-2.5 text-xs font-semibold text-foreground">
                {isEnabled ? 'Size Guide Enabled' : 'Size Guide Disabled'}
              </span>
            </label>
          </div>
        </div>
      </CardHeader>

      {!isEnabled ? (
        <CardContent className="py-8 text-center space-y-3">
          <div className="mx-auto w-10 h-10 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
            <Ruler className="h-5 w-5" />
          </div>
          <div className="max-w-md mx-auto">
            <p className="text-sm font-medium text-foreground">
              No Size Guide Attached
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Enable the size guide to help customers pick the exact fit and
              drastically reduce returns.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleToggle(true)}
            className="text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Enable Size Guide
          </Button>
        </CardContent>
      ) : (
        <CardContent className="p-4 sm:p-6 space-y-6">
          {/* Quick Presets Bar */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border/40 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Quick Size Patterns (1-Click Fill)
              </span>
              <span className="text-[11px] text-muted-foreground">
                Choose a template to instantly fill common sizes
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {SIZE_CHART_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className="px-2.5 py-1 text-xs rounded-md border border-border bg-background hover:bg-muted/70 hover:border-foreground/40 transition-colors text-foreground font-medium cursor-pointer"
                  title={preset.description}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Guide Title & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="guide-title" className="text-xs font-medium">
                  Size Guide Heading / Title
                </Label>
                {productTitle && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdate({
                        title: `Size Guide - ${productTitle}`,
                      })
                    }
                    className="text-[11px] text-primary hover:underline cursor-pointer"
                  >
                    Match Product Title
                  </button>
                )}
              </div>
              <Input
                id="guide-title"
                value={chart.title || ''}
                onChange={e => handleUpdate({ title: e.target.value })}
                placeholder="e.g. Size Guide - SIGNATURE DROP SHOULDER TEE"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Measurement Unit</Label>
              <Select
                value={chart.unit || 'IN'}
                onValueChange={val => {
                  if (val) handleUpdate({ unit: val });
                }}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN" className="text-xs">
                    Inches (IN)
                  </SelectItem>
                  <SelectItem value="CM" className="text-xs">
                    Centimeters (CM)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Size Columns Manager */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <Label className="text-xs font-semibold text-foreground">
                Size Columns ({chart.columns.length})
              </Label>

              {availableProductSizes.length > 0 && (
                <button
                  type="button"
                  onClick={syncColumnsWithProductSizes}
                  className="text-xs text-primary hover:underline flex items-center gap-1 cursor-pointer font-medium"
                >
                  <RefreshCw className="h-3 w-3" />
                  Sync from Product Sizes ({availableProductSizes.join(', ')})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {chart.columns.map(col => (
                <span
                  key={col}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-foreground text-background text-xs font-mono font-bold shadow-xs"
                >
                  {col}
                  {chart.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeColumn(col)}
                      className="hover:text-white transition-colors cursor-pointer text-background/80 "
                      title={`Remove column ${col}`}
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}

              <div className="inline-flex items-center gap-1.5">
                <Input
                  value={newColumnInput}
                  onChange={e => setNewColumnInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addColumn();
                    }
                  }}
                  placeholder="+ Size (e.g. 3XL, 40)"
                  className="w-28 h-8 text-xs font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addColumn}
                  className="h-8 px-2 text-xs"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>

          {/* Measurement Grid Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-foreground">
                Measurement Points & Values
              </Label>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer font-medium"
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? 'Hide Preview' : 'Show Live Preview'}
              </button>
            </div>

            {/* Editable Spreadsheet Table */}
            <div className="overflow-x-auto rounded-lg border border-border/80 bg-background shadow-xs">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/60 text-muted-foreground uppercase tracking-wider font-semibold border-b border-border/80">
                  <tr>
                    <th className="py-2.5 px-3 w-56 min-w-50">
                      Measurement Points
                    </th>
                    {chart.columns.map(col => (
                      <th
                        key={col}
                        className="py-2.5 px-2 text-center min-w-17.5 font-mono font-bold text-foreground"
                      >
                        {col}
                      </th>
                    ))}
                    <th className="py-2.5 px-2 text-right w-16">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {chart.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-muted/20 group">
                      {/* Point Name Input */}
                      <td className="py-2 px-3">
                        <Input
                          value={row.point}
                          onChange={e => updateRowPoint(rIdx, e.target.value)}
                          placeholder="e.g. 1/2 CHEST (IN)"
                          className="h-8 text-xs font-medium"
                        />
                      </td>

                      {/* Values for each column */}
                      {chart.columns.map(col => (
                        <td key={col} className="py-2 px-1.5">
                          <Input
                            value={row.values[col] ?? ''}
                            onChange={e =>
                              updateRowValue(rIdx, col, e.target.value)
                            }
                            placeholder="-"
                            className="h-8 text-xs text-center font-mono tabular-nums px-1"
                          />
                        </td>
                      ))}

                      {/* Actions */}
                      <td className="py-2 px-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive cursor-pointer"
                            onClick={() => removeRow(rIdx)}
                            title="Delete row"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {chart.rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={chart.columns.length + 2}
                        className="py-6 text-center text-xs text-muted-foreground"
                      >
                        No measurement rows added yet. Click &quot;Add
                        Measurement Point&quot; below.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Quick Suggestions for Measurement Points */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-muted-foreground mr-1">
                Quick add measurement:
              </span>
              {COMMON_MEASUREMENT_POINTS.filter(
                p => !chart.rows.some(r => r.point.toUpperCase() === p),
              )
                .slice(0, 6)
                .map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => addRow(p)}
                    className="px-2 py-0.5 text-[11px] rounded-full border border-dashed border-border bg-muted/40 hover:bg-muted text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
                  >
                    + {p}
                  </button>
                ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addRow()}
                className="h-7 text-xs ml-auto"
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Custom Point
              </Button>
            </div>
          </div>

          {/* Notes / Fit description */}
          <div className="space-y-1.5 pt-1">
            <Label htmlFor="guide-notes" className="text-xs font-medium">
              Sizing Notes / Fit Guidance (Optional)
            </Label>
            <Input
              id="guide-notes"
              value={chart.notes || ''}
              onChange={e => handleUpdate({ notes: e.target.value })}
              placeholder="e.g. All measurements are in inches. Tolerance +/- 0.5 inch. Measurements taken laid flat."
              className="h-8.5 text-xs text-muted-foreground"
            />
          </div>

          {/* Live Storefront Preview */}
          {showPreview && (
            <div className="p-4 rounded-xl border border-border/80 bg-muted/15 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-green-500" />
                  Live Storefront Preview
                </span>
                <span className="text-[11px] text-muted-foreground">
                  How customers see this on the product page
                </span>
              </div>

              <div className="bg-background rounded-lg p-4 border border-border/60 shadow-xs">
                <h4 className="text-[14px] font-bold text-foreground uppercase tracking-wider mb-3">
                  {chart.title || 'SIZE GUIDE'}
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="py-2.5 px-3 text-left font-semibold text-foreground uppercase tracking-wider">
                          Measurement Points
                        </th>
                        {chart.columns.map(col => (
                          <th
                            key={col}
                            className="py-2.5 px-3 text-center font-bold text-foreground uppercase tracking-wider font-mono"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {chart.rows.map((row, idx) => (
                        <tr
                          key={idx}
                          className={
                            idx % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                          }
                        >
                          <td className="py-2.5 px-3 font-medium text-foreground">
                            {row.point}
                          </td>
                          {chart.columns.map(col => (
                            <td
                              key={col}
                              className="py-2.5 px-3 text-center font-mono tabular-nums text-muted-foreground"
                            >
                              {row.values[col] || '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {chart.notes && (
                  <p className="text-[11px] text-muted-foreground mt-3 italic">
                    * {chart.notes}
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

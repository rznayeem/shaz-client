'use client';

import React from 'react';
import { Ruler, X, Check } from 'lucide-react';
import type { DynamicSizeChart } from '@/types/productDetail';
import SizeGuideTable from './SizeGuideTable';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  chart: DynamicSizeChart;
  selectedSize?: string;
  onSelectSize?: (size: string) => void;
  availableSizes?: string[];
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  isOpen,
  onClose,
  chart,
  selectedSize,
  onSelectSize,
  availableSizes = [],
}) => {
  if (!isOpen || !chart) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 xs:p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Backdrop click */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-3xl max-h-[92vh] sm:max-h-[90vh] overflow-y-auto rounded-xl sm:rounded-2xl bg-background border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-border/60 pb-3 sm:pb-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Ruler className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-foreground tracking-tight leading-snug">
                {chart.title || 'Product Size Guide'}
              </h3>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 line-clamp-1 sm:line-clamp-none">
                Accurate garment measurements to ensure a perfect fit
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border/80 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X size={15} />
          </button>
        </div>

        {/* Quick Size Switcher within Modal */}
        {chart.columns.length > 0 && onSelectSize && (
          <div className="mt-3.5 sm:mt-5 p-3 sm:p-3.5 rounded-lg sm:rounded-xl bg-muted/40 border border-border/40 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 sm:gap-3">
            <div className="text-xs">
              <span className="font-semibold text-foreground">
                Highlighting Size:{' '}
              </span>
              <span className="font-bold text-primary font-mono text-sm ml-1">
                {selectedSize || chart.columns[0]}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {chart.columns.map(col => {
                const isSelected =
                  selectedSize &&
                  col.trim().toLowerCase() === selectedSize.trim().toLowerCase();

                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onSelectSize(col)}
                    className={`px-2.5 sm:px-3 py-1 rounded-md text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-foreground text-background shadow-xs'
                        : 'border border-border/80 bg-background text-foreground hover:border-foreground'
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Measurement Table */}
        <div className="mt-4 sm:mt-6">
          <SizeGuideTable
            chart={chart}
            highlightedSize={selectedSize}
            showHeader={false}
          />
        </div>

        {/* How to Measure guidance */}
        <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg sm:rounded-xl border border-dashed border-border/80 bg-muted/20 text-xs space-y-1.5 sm:space-y-2">
          <p className="font-semibold text-foreground uppercase tracking-wider text-[10px] sm:text-[11px]">
            Tips For The Perfect Fit:
          </p>
          <ul className="text-muted-foreground text-[11px] sm:text-xs space-y-1 sm:space-y-1.5 list-disc list-inside leading-relaxed">
            <li>
              Measure a similar garment from your wardrobe that fits you well and compare against the points above.
            </li>
            <li>
              Chest measurements labeled &quot;1/2 CHEST&quot; represent seam-to-seam across the front when laid flat. Double this for full circumference.
            </li>
            <li>
              If you fall between sizes, order the larger size for a relaxed/oversized drape or smaller for a slim fit.
            </li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-border/60 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-foreground text-white text-xs font-semibold uppercase tracking-wider hover:bg-black transition-colors cursor-pointer text-center"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};

export default SizeGuideModal;

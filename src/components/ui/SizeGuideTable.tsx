'use client';

import React from 'react';
import type { DynamicSizeChart } from '@/types/productDetail';

interface SizeGuideTableProps {
  chart: DynamicSizeChart;
  highlightedSize?: string;
  className?: string;
  showHeader?: boolean;
}

export const SizeGuideTable: React.FC<SizeGuideTableProps> = ({
  chart,
  highlightedSize,
  className = '',
  showHeader = true,
}) => {
  if (!chart || !chart.columns?.length || !chart.rows?.length) {
    return null;
  }

  const unitLabel = chart.unit?.toUpperCase() === 'CM' ? 'CM' : 'INCHES';

  return (
    <div className={`w-full ${className}`}>
      {showHeader && (
        <div className="flex items-center justify-between gap-2.5 sm:gap-3 mb-3 sm:mb-4">
          <h4 className="text-xs sm:text-[14px] font-semibold text-foreground uppercase tracking-wider">
            {chart.title || 'SIZE GUIDE'}
          </h4>
          <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-2 py-0.5 rounded-sm bg-muted/60">
            {unitLabel}
          </span>
        </div>
      )}

      {/* Responsive table container */}
      <div className="overflow-x-auto rounded-lg border border-[#E5E5E5] dark:border-border shadow-2xs bg-card">
        <table className="w-full text-xs sm:text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#F8F8F8] dark:bg-muted/40 border-b border-[#E5E5E5] dark:border-border">
              <th className="py-2.5 px-3 sm:py-3 sm:px-4 text-left font-semibold text-foreground uppercase tracking-wider min-w-36 sm:min-w-44 text-xs sm:text-[13px]">
                Measurement Points
              </th>
              {chart.columns.map(col => {
                const isSelected =
                  highlightedSize &&
                  col.trim().toLowerCase() === highlightedSize.trim().toLowerCase();

                return (
                  <th
                    key={col}
                    className={`py-2.5 px-2.5 sm:py-3 sm:px-3.5 text-center font-mono font-bold uppercase tracking-wider transition-colors min-w-14 sm:min-w-16 text-xs sm:text-[13px] ${
                      isSelected
                        ? 'bg-foreground text-background font-extrabold shadow-inner'
                        : 'text-foreground'
                    }`}
                  >
                    <span>{col}</span>
                    {isSelected && (
                      <span className="block text-[8px] sm:text-[9px] font-sans font-normal tracking-normal text-background/80">
                        Selected
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFEF] dark:divide-border/50">
            {chart.rows.map((row, idx) => (
              <tr
                key={idx}
                className={`transition-colors hover:bg-muted/20 ${
                  idx % 2 === 0 ? 'bg-transparent' : 'bg-muted/10'
                }`}
              >
                {/* Measurement point name */}
                <td className="py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-foreground tracking-wide text-xs sm:text-[13px]">
                  {row.point}
                </td>

                {/* Values for each column */}
                {chart.columns.map(col => {
                  const isSelected =
                    highlightedSize &&
                    col.trim().toLowerCase() ===
                      highlightedSize.trim().toLowerCase();
                  const val = row.values[col];
                  const displayVal =
                    val !== undefined && val !== null && String(val).trim() !== ''
                      ? String(val)
                      : '-';

                  return (
                    <td
                      key={col}
                      className={`py-2.5 px-2.5 sm:py-3 sm:px-3.5 text-center font-mono tabular-nums transition-colors text-xs sm:text-[13px] ${
                        isSelected
                          ? 'bg-primary/10 text-foreground font-semibold'
                          : 'text-paragraph'
                      }`}
                    >
                      {displayVal}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sizing Guidance / Tolerance Notes */}
      {chart.notes && (
        <p className="text-[11px] sm:text-[12px] text-paragraph/90 mt-2.5 sm:mt-3 leading-relaxed flex items-start gap-1.5">
          <span className="text-[#54231F] font-bold shrink-0">*</span>
          <span>{chart.notes}</span>
        </p>
      )}
    </div>
  );
};

export default SizeGuideTable;

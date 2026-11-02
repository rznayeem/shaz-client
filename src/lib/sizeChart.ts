import type { DynamicSizeChart, SizeChartMeasurementRow, SizeChartRow } from '@/types/productDetail';

/**
 * Standard suggested measurement points for quick adding in admin dashboard
 */
export const COMMON_MEASUREMENT_POINTS = [
  'LENGTH (IN)',
  'WIDTH (IN)',
  'BORDER WIDTH (IN)',
  '1/2 CHEST (IN)',
  'BODY LENGTH (IN)',
  'WAIST (IN)',
  'HIP (IN)',
  'THIGH (IN)',
  'INSEAM (IN)',
  'SHOULDER (IN)',
  'SLEEVE LENGTH (IN)',
  'COLLAR (IN)',
  'BOTTOM OPENING (IN)',
  'CHEST (IN)',
];

export interface SizeChartPreset {
  id: string;
  name: string;
  description: string;
  chart: DynamicSizeChart;
}

export const SIZE_CHART_PRESETS: SizeChartPreset[] = [
  {
    id: 'kashmiri-shawl',
    name: 'Kashmiri Shawl / Wrap',
    description: 'Free Size (40×80 in) & King Size (45×90 in) with Length, Width & Border Width',
    chart: {
      title: 'Size Guide - Royal Kashmiri Shawl',
      columns: ['Free Size (40×80)', 'King Size (45×90)'],
      rows: [
        {
          point: 'LENGTH (IN)',
          values: { 'Free Size (40×80)': '80', 'King Size (45×90)': '90' },
        },
        {
          point: 'WIDTH (IN)',
          values: { 'Free Size (40×80)': '40', 'King Size (45×90)': '45' },
        },
        {
          point: 'BORDER WIDTH (IN)',
          values: { 'Free Size (40×80)': '4.5', 'King Size (45×90)': '5.0' },
        },
      ],
      unit: 'IN',
      notes: 'Generous full-body drape suitable for all body types. Measurements in inches.',
    },
  },
  {
    id: 'tshirt-drop-shoulder',
    name: 'Drop Shoulder / Oversized Tee',
    description: 'S to XXL with 1/2 Chest and Body Length',
    chart: {
      title: 'Size Guide - Signature Drop Shoulder Tee',
      columns: ['S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        {
          point: '1/2 CHEST (IN)',
          values: { S: '21.25', M: '22.05', L: '22.85', XL: '23.65', XXL: '24.45' },
        },
        {
          point: 'BODY LENGTH (IN)',
          values: { S: '28.25', M: '29.05', L: '29.85', XL: '30.65', XXL: '31.45' },
        },
        {
          point: 'SHOULDER (IN)',
          values: { S: '20.5', M: '21.25', L: '22.0', XL: '22.75', XXL: '23.5' },
        },
        {
          point: 'SLEEVE LENGTH (IN)',
          values: { S: '8.5', M: '9.0', L: '9.5', XL: '10.0', XXL: '10.5' },
        },
      ],
      unit: 'IN',
      notes: 'All measurements are in inches. Tolerance +/- 0.5 inch. Measurements taken laid flat.',
    },
  },
  {
    id: 'pants-cargo-jeans',
    name: 'Pants / Cargo / Denim',
    description: 'Waist sizes 30 to 38 with Waist, Length, Hip & Thigh',
    chart: {
      title: 'Size Guide - Premium Straight-Fit Cargo Pants',
      columns: ['30', '32', '34', '36', '38'],
      rows: [
        {
          point: 'WAIST (IN)',
          values: { '30': '30', '32': '32', '34': '34', '36': '36', '38': '38' },
        },
        {
          point: 'LENGTH (IN)',
          values: { '30': '39', '32': '40', '34': '41', '36': '41.5', '38': '42' },
        },
        {
          point: 'HIP (IN)',
          values: { '30': '38', '32': '40', '34': '42', '36': '44', '38': '46' },
        },
        {
          point: 'THIGH (IN)',
          values: { '30': '22', '32': '23', '34': '24', '36': '25', '38': '26' },
        },
      ],
      unit: 'IN',
      notes: 'All measurements are in inches. Tolerance +/- 0.5 inch.',
    },
  },
  {
    id: 'polo-tshirt',
    name: 'Polo T-Shirt',
    description: 'M to XXL with Chest, Length and Sleeve',
    chart: {
      title: 'Size Guide - Classic Polo Shirt',
      columns: ['M', 'L', 'XL', 'XXL'],
      rows: [
        {
          point: 'CHEST (IN)',
          values: { M: '38', L: '40', XL: '42', XXL: '44' },
        },
        {
          point: 'BODY LENGTH (IN)',
          values: { M: '27.5', L: '28.5', XL: '29.5', XXL: '30.5' },
        },
        {
          point: 'SLEEVE LENGTH (IN)',
          values: { M: '8.0', L: '8.5', XL: '9.0', XXL: '9.5' },
        },
      ],
      unit: 'IN',
      notes: 'All measurements are in inches. Regular fit.',
    },
  },
  {
    id: 'panjabi',
    name: 'Panjabi / Kurta',
    description: 'Numeric sizes 38 to 46 with Chest, Length, Sleeve & Collar',
    chart: {
      title: 'Size Guide - Signature Panjabi',
      columns: ['38', '40', '42', '44', '46'],
      rows: [
        {
          point: 'CHEST (IN)',
          values: { '38': '40', '40': '42', '42': '44', '44': '46', '46': '48' },
        },
        {
          point: 'LENGTH (IN)',
          values: { '38': '38', '40': '40', '42': '42', '44': '44', '46': '46' },
        },
        {
          point: 'SLEEVE (IN)',
          values: { '38': '24', '40': '24.5', '42': '25', '44': '25.5', '46': '26' },
        },
        {
          point: 'COLLAR (IN)',
          values: { '38': '15', '40': '15.5', '42': '16', '44': '16.5', '46': '17' },
        },
      ],
      unit: 'IN',
      notes: 'All measurements are in inches. Tailored comfort fit.',
    },
  },
  {
    id: 'shirt',
    name: 'Formal / Casual Shirt',
    description: 'S to XXL with Chest, Length, Collar & Sleeve',
    chart: {
      title: 'Size Guide - Tailored Shirt',
      columns: ['S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        {
          point: 'CHEST (IN)',
          values: { S: '38', M: '40', L: '42', XL: '44', XXL: '46' },
        },
        {
          point: 'BODY LENGTH (IN)',
          values: { S: '28', M: '29', L: '30', XL: '31', XXL: '32' },
        },
        {
          point: 'COLLAR (IN)',
          values: { S: '14.5', M: '15', L: '15.5', XL: '16', XXL: '16.5' },
        },
        {
          point: 'SLEEVE LENGTH (IN)',
          values: { S: '32', M: '33', L: '34', XL: '35', XXL: '36' },
        },
      ],
      unit: 'IN',
      notes: 'All measurements are in inches. Slim/Regular fit.',
    },
  },
];

/**
 * Normalizes any size chart format (dynamic object, legacy array, or null)
 * into a consistent DynamicSizeChart structure for UI rendering.
 */
export function normalizeSizeChart(
  input: any,
  fallbackTitle?: string,
): DynamicSizeChart | null {
  if (!input) return null;

  // Case 1: Already in DynamicSizeChart format
  if (
    typeof input === 'object' &&
    !Array.isArray(input) &&
    Array.isArray(input.columns) &&
    input.columns.length > 0 &&
    Array.isArray(input.rows) &&
    input.rows.length > 0
  ) {
    return {
      title:
        input.title ||
        (fallbackTitle ? `Size Guide - ${fallbackTitle}` : 'Size Guide'),
      columns: input.columns.map((c: any) => String(c).trim()).filter(Boolean),
      rows: input.rows.map((r: any) => ({
        point: String(r.point || '').trim(),
        values: typeof r.values === 'object' && r.values !== null ? r.values : {},
      })),
      unit: input.unit || 'IN',
      notes: input.notes,
    };
  }

  // Case 2: Legacy array format: [{ size: 'M', length: 28, chest: 40, ... }]
  if (Array.isArray(input) && input.length > 0) {
    const validRows = input.filter((r) => r && typeof r === 'object');
    if (validRows.length === 0) return null;

    // Check if items have a `size` property
    const hasSizeField = validRows.some((r) => r.size);
    if (!hasSizeField) return null;

    const columns: string[] = [];
    validRows.forEach((r) => {
      const sz = String(r.size || '').trim();
      if (sz && !columns.includes(sz)) {
        columns.push(sz);
      }
    });

    if (columns.length === 0) return null;

    // Collect all measurement point keys
    const ignoredKeys = new Set(['size', '_id', 'id', '__v']);
    const pointKeys: string[] = [];
    validRows.forEach((r) => {
      Object.keys(r).forEach((k) => {
        if (!ignoredKeys.has(k) && !pointKeys.includes(k)) {
          pointKeys.push(k);
        }
      });
    });

    if (pointKeys.length === 0) return null;

    const rows: SizeChartMeasurementRow[] = pointKeys.map((key) => {
      const values: Record<string, string | number> = {};
      validRows.forEach((r) => {
        const sz = String(r.size || '').trim();
        if (sz && r[key] !== undefined && r[key] !== null) {
          values[sz] = r[key];
        }
      });
      return {
        point: `${key.toUpperCase()} (IN)`,
        values,
      };
    });

    return {
      title: fallbackTitle ? `Size Guide - ${fallbackTitle}` : 'Size Guide',
      columns,
      rows,
      unit: 'IN',
      notes: 'All measurements are in inches. Tolerance +/- 0.5 inch.',
    };
  }

  return null;
}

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
    id: 'kids-bd-2pc',
    name: 'Kids 2-Piece Set (BD Standard Age / Size 20–30)',
    description: 'Ages 2–12 Years (BD Tag Sizes 20, 22, 24, 26, 28, 30) with Top Chest, Top Length & Pant Length',
    chart: {
      title: 'সোনামণিদের সাইজ গাইড (Kids 2-Piece Co-Ord Set Size Chart)',
      columns: [
        '2-3 Yrs (20)',
        '3-4 Yrs (22)',
        '5-6 Yrs (24)',
        '7-8 Yrs (26)',
        '9-10 Yrs (28)',
        '11-12 Yrs (30)',
      ],
      rows: [
        {
          point: 'TOP CHEST / বডি (IN)',
          values: {
            '2-3 Yrs (20)': '22',
            '3-4 Yrs (22)': '24',
            '5-6 Yrs (24)': '26',
            '7-8 Yrs (26)': '28',
            '9-10 Yrs (28)': '30',
            '11-12 Yrs (30)': '32',
          },
        },
        {
          point: 'TOP LENGTH / টপ লম্বা (IN)',
          values: {
            '2-3 Yrs (20)': '15',
            '3-4 Yrs (22)': '16.5',
            '5-6 Yrs (24)': '18',
            '7-8 Yrs (26)': '19.5',
            '9-10 Yrs (28)': '21',
            '11-12 Yrs (30)': '22.5',
          },
        },
        {
          point: 'PANT LENGTH / প্যান্ট লম্বা (IN)',
          values: {
            '2-3 Yrs (20)': '20',
            '3-4 Yrs (22)': '22.5',
            '5-6 Yrs (24)': '25',
            '7-8 Yrs (26)': '28',
            '9-10 Yrs (28)': '31',
            '11-12 Yrs (30)': '34',
          },
        },
        {
          point: 'WAIST ELASTIC / কোমর (IN)',
          values: {
            '2-3 Yrs (20)': '17-21',
            '3-4 Yrs (22)': '18-22',
            '5-6 Yrs (24)': '19-24',
            '7-8 Yrs (26)': '20-26',
            '9-10 Yrs (28)': '21-28',
            '11-12 Yrs (30)': '22-30',
          },
        },
      ],
      unit: 'IN',
      notes: 'সব মাপ ইঞ্চিতে (Inches) দেওয়া হয়েছে। বাচ্চার স্বাস্থ্য ভালো বা লম্বা হলে ১ সাইজ বড় নেওয়ার পরামর্শ দেওয়া হচ্ছে।',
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
  input: DynamicSizeChart | SizeChartRow[] | Record<string, unknown> | null | undefined,
  fallbackTitle?: string,
): DynamicSizeChart | null {
  if (!input) return null;

  // Case 1: Already in DynamicSizeChart format
  if (
    typeof input === 'object' &&
    !Array.isArray(input) &&
    Array.isArray((input as DynamicSizeChart).columns) &&
    (input as DynamicSizeChart).columns.length > 0 &&
    Array.isArray((input as DynamicSizeChart).rows) &&
    (input as DynamicSizeChart).rows.length > 0
  ) {
    const chartInput = input as DynamicSizeChart;
    return {
      title:
        chartInput.title ||
        (fallbackTitle ? `Size Guide - ${fallbackTitle}` : 'Size Guide'),
      columns: chartInput.columns.map((c: unknown) => String(c).trim()).filter(Boolean),
      rows: chartInput.rows.map((r: Partial<SizeChartMeasurementRow>) => ({
        point: String(r?.point || '').trim(),
        values:
          typeof r?.values === 'object' && r.values !== null
            ? (r.values as Record<string, string | number>)
            : {},
      })),
      unit: chartInput.unit || 'IN',
      notes: chartInput.notes,
    };
  }

  // Case 2: Legacy array format: [{ size: 'M', length: 28, chest: 40, ... }]
  if (Array.isArray(input) && input.length > 0) {
    const validRows = input.filter(
      (r): r is SizeChartRow => Boolean(r) && typeof r === 'object',
    );
    if (validRows.length === 0) return null;

    // Check if items have a `size` property
    const hasSizeField = validRows.some((r) => Boolean(r.size));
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
        const val = r[key];
        if (sz && val !== undefined && val !== null) {
          values[sz] = val;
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

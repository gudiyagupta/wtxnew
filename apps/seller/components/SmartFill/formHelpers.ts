import type {
  SmartFillDataPayload,
  SmartFillTradeAttributeField,
} from './types';

export type SmartFillScalarField = {
  value?: unknown;
  unit?: unknown;
  tier?: unknown;
};

export type SmartFillBuiltPackage = {
  id: number;
  dimension: {
    length: string;
    width: string;
    height: string;
    unit: 'cm' | 'in' | '';
  };
  weight: {
    noOfboxes: string;
    unit: 'kg' | 'lbs' | '';
  };
  numberOfBoxes: string;
};

export const normalizeSmartFillText = (value?: unknown): string =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\bsoya\b/g, 'soybean')
    .replace(/\bsoybeans\b/g, 'soybean')
    .replace(/\bcorns\b/g, 'corn')
    .replace(/\s+/g, ' ')
    .trim();

export const smartFillTokens = (value?: unknown): string[] =>
  normalizeSmartFillText(value)
    .split(' ')
    .map((token) => token.trim())
    .filter((token) => token.length > 2);

export const parseSmartFillNumber = (value?: unknown): string => {
  const text = String(value ?? '');
  const match = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return match ? match[0] : '';
};

export const parseSmartFillDays = (value?: unknown): string => {
  const text = String(value ?? '').trim();
  const explicitDays = text.match(/(\d+)\s*(day|days)\b/i);
  if (explicitDays?.[1]) return explicitDays[1];

  const dateRange = text.match(
    /([A-Za-z]+)\s+(\d{1,2})\s*[-\u2013]\s*([A-Za-z]+)\s+(\d{1,2}),?\s*(\d{4})/
  );
  if (dateRange) {
    const [, startMonth, startDay, endMonth, endDay, year] = dateRange;
    const start = new Date(`${startMonth} ${startDay}, ${year}`);
    const end = new Date(`${endMonth} ${endDay}, ${year}`);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      const diffDays = Math.max(
        1,
        Math.ceil((end.getTime() - start.getTime()) / 86_400_000)
      );
      return String(diffDays);
    }
  }

  const firstNumber = parseSmartFillNumber(text);
  return firstNumber ? String(parseInt(firstNumber, 10)) : '';
};

export const normalizeSmartFillWeightUnit = (
  unit?: unknown
): 'kg' | 'lbs' | '' => {
  const text = String(unit ?? '').toLowerCase();
  if (
    [
      'kg',
      'kgs',
      'kilogram',
      'kilograms',
      'mt',
      'metric ton',
      'metric tons',
      'tonne',
      'tonnes',
    ].includes(text)
  ) {
    return 'kg';
  }
  if (['lb', 'lbs', 'pound', 'pounds'].includes(text)) {
    return 'lbs';
  }
  return '';
};

export const normalizeSmartFillDimensionUnit = (
  unit?: unknown
): 'cm' | 'in' | '' => {
  const text = String(unit ?? '').toLowerCase();
  if (['cm', 'cms', 'centimeter', 'centimeters'].includes(text)) return 'cm';
  if (['in', 'inch', 'inches'].includes(text)) return 'in';
  return '';
};

export const normalizeSmartFillWeightValue = (
  weight?: unknown,
  unit?: unknown
): string => {
  const value = Number(parseSmartFillNumber(weight));
  if (!Number.isFinite(value)) return '';

  const unitText = String(unit ?? '').toLowerCase();
  if (['mt', 'metric ton', 'metric tons', 'tonne', 'tonnes'].includes(unitText)) {
    return String(value * 1000);
  }

  return String(value);
};

export const fieldValue = (field?: SmartFillScalarField | null): unknown => {
  if (field === null || field === undefined) return '';
  if (typeof field !== 'object') return field;
  return (field as SmartFillScalarField).value ?? '';
};

export const fieldUnit = (field?: SmartFillScalarField | null): unknown => {
  if (field === null || field === undefined) return '';
  if (typeof field !== 'object') return '';
  return (field as SmartFillScalarField).unit ?? '';
};

export const fieldTier = (field?: SmartFillScalarField | null): string => {
  if (field === null || field === undefined) return '';
  if (typeof field !== 'object') return '';
  const tier = (field as SmartFillScalarField).tier;
  return typeof tier === 'string' ? tier : '';
};

export const shouldFill = (field?: SmartFillScalarField | null): boolean => {
  const tier = fieldTier(field);
  if (!tier) {
    const value = fieldValue(field);
    return value !== null && value !== undefined && String(value).trim() !== '';
  }
  return tier !== 'manual_required';
};

export const flattenSmartFillAttributes = (
  attrs?: Record<string, SmartFillTradeAttributeField | unknown> | null
): Record<string, string> => {
  if (!attrs || typeof attrs !== 'object') return {};

  const out: Record<string, string> = {};
  for (const [key, raw] of Object.entries(attrs)) {
    if (raw === null || raw === undefined) continue;
    if (typeof raw === 'string' || typeof raw === 'number') {
      out[key] = String(raw);
      continue;
    }
    if (typeof raw === 'object' && 'value' in (raw as Record<string, unknown>)) {
      const field = raw as SmartFillTradeAttributeField;
      if (field.tier === 'manual_required') continue;
      if (field.value === null || field.value === undefined) continue;
      out[key] = String(field.value);
    }
  }

  return out;
};

export const buildSmartFillNotes = (data: SmartFillDataPayload): string => {
  const tradeAttributesFlat = flattenSmartFillAttributes(data.tradeAttributes);
  const tradeAttributeNotes = Object.entries(tradeAttributesFlat)
    .filter(([, value]) => value && String(value).trim())
    .map(([key, value]) => `${key}: ${value}`);
  const keywords = Array.isArray(data.keywords) ? data.keywords : [];
  const notesValue = shouldFill(data.additionalNotes)
    ? String(fieldValue(data.additionalNotes) ?? '')
    : '';
  const descriptionValue = shouldFill(data.productDescription)
    ? String(fieldValue(data.productDescription) ?? '')
    : '';

  return [
    notesValue,
    descriptionValue,
    tradeAttributeNotes.length
      ? `Extracted trade attributes:\n${tradeAttributeNotes.join('\n')}`
      : '',
    keywords.length ? `Keywords: ${keywords.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
};

export const buildSmartFillPackage = (
  data: SmartFillDataPayload
): SmartFillBuiltPackage | null => {
  const pd = data.packageDimensions;
  if (!pd) return null;

  const lengthField = pd.length;
  const breadthField = pd.breadth;
  const heightField = pd.height;
  const weightField = pd.weight;
  const boxesField = pd.numberOfBoxes;

  const dimUnit =
    normalizeSmartFillDimensionUnit(fieldUnit(lengthField)) ||
    normalizeSmartFillDimensionUnit(fieldUnit(breadthField)) ||
    normalizeSmartFillDimensionUnit(fieldUnit(heightField)) ||
    '';

  const lengthVal = shouldFill(lengthField)
    ? parseSmartFillNumber(fieldValue(lengthField))
    : '';
  const widthVal = shouldFill(breadthField)
    ? parseSmartFillNumber(fieldValue(breadthField))
    : '';
  const heightVal = shouldFill(heightField)
    ? parseSmartFillNumber(fieldValue(heightField))
    : '';
  const weightRaw = shouldFill(weightField) ? fieldValue(weightField) : '';
  const weightUnitRaw = shouldFill(weightField) ? fieldUnit(weightField) : '';
  const weightVal = normalizeSmartFillWeightValue(weightRaw, weightUnitRaw);
  const weightUnitVal = normalizeSmartFillWeightUnit(weightUnitRaw);
  const numBoxesVal = shouldFill(boxesField)
    ? parseSmartFillNumber(fieldValue(boxesField))
    : '';

  const builtPackage: SmartFillBuiltPackage = {
    id: 1,
    dimension: {
      length: lengthVal,
      width: widthVal,
      height: heightVal,
      unit: dimUnit,
    },
    weight: {
      noOfboxes: weightVal,
      unit: weightUnitVal,
    },
    numberOfBoxes: numBoxesVal,
  };

  const hasAny =
    builtPackage.dimension.length ||
    builtPackage.dimension.width ||
    builtPackage.dimension.height ||
    builtPackage.weight.noOfboxes ||
    builtPackage.numberOfBoxes;

  return hasAny ? builtPackage : null;
};

// Color/quality adjectives that are NOT distinguishing on their own.
// A shared generic modifier (e.g. "red") must never produce a match.
const SMART_FILL_GENERIC_TOKENS = new Set([
  'red', 'green', 'yellow', 'white', 'black', 'brown',
  'organic', 'fresh', 'dried', 'raw', 'whole', 'natural',
  'premium', 'grade', 'quality', 'frozen', 'pure',
]);

// Light singularization so "onions" matches "onion". Local to the matcher —
// we do NOT touch normalizeSmartFillText (its output feeds notes/package parsing).
const stemSmartFillToken = (token: string): string => {
  if (token.length >= 5 && token.endsWith('es')) return token.slice(0, -2);
  if (token.length >= 4 && token.endsWith('s')) return token.slice(0, -1);
  return token;
};

const stemmedTokenSet = (value?: unknown): Set<string> =>
  new Set(smartFillTokens(value).map(stemSmartFillToken));

export interface SmartFillProductMatch<TProduct = unknown> {
  product: TProduct;
  /** Jaccard over stemmed name token sets, 0..1. */
  nameScore: number;
  /** Count of shared NON-generic name tokens. */
  distinguishingMatches: number;
  /** Count of shared blob tokens — weak tiebreaker only. */
  blobScore: number;
}

const getProductLabel = (product: any): string =>
  product?.productName || product?.label || product?.value || '';

/**
 * Pure, testable product matcher for Smart Fill.
 *
 * Matching is driven by the extracted PRODUCT NAME vs each catalog label.
 * A product is only eligible if:
 *   1. Jaccard(name tokens) >= threshold, AND
 *   2. at least one shared token is a distinguishing (non-generic) token.
 * The broad text blob is used ONLY to break ties between already-eligible
 * candidates — never as the sole basis for a selection.
 *
 * Returns null when no product clears the threshold (caller must leave the
 * dropdown unselected rather than force a weak match).
 */
export const matchSmartFillProduct = <TProduct = any>(
  extracted: { productName?: unknown; blobText?: unknown },
  productList: TProduct[] | null | undefined,
  threshold = 0.5
): SmartFillProductMatch<TProduct> | null => {
  const nameTokens = stemmedTokenSet(extracted?.productName);
  if (nameTokens.size === 0) return null; // empty extracted name → no match

  const blobTokens = stemmedTokenSet(extracted?.blobText);

  const scored = (productList || [])
    .map((product) => {
      const productNameTokens = stemmedTokenSet(getProductLabel(product));
      if (productNameTokens.size === 0) {
        return { product, nameScore: 0, distinguishingMatches: 0, blobScore: 0 };
      }

      let intersection = 0;
      let distinguishingMatches = 0;
      productNameTokens.forEach((t) => {
        if (nameTokens.has(t)) {
          intersection += 1;
          if (!SMART_FILL_GENERIC_TOKENS.has(t)) distinguishingMatches += 1;
        }
      });
      const union = new Set([...nameTokens, ...productNameTokens]).size;
      const nameScore = union === 0 ? 0 : intersection / union;

      let blobScore = 0;
      productNameTokens.forEach((t) => {
        if (blobTokens.has(t)) blobScore += 1;
      });

      return { product, nameScore, distinguishingMatches, blobScore };
    })
    .filter((c) => c.nameScore >= threshold && c.distinguishingMatches >= 1)
    .sort(
      (a, b) =>
        b.nameScore - a.nameScore ||
        b.distinguishingMatches - a.distinguishingMatches ||
        b.blobScore - a.blobScore // weak tiebreaker only
    );

  return scored[0] ?? null;
};

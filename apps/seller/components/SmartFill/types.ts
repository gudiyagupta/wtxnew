// ---------------------------------------------------------------
// Smart Fill payload types.
// Mirrors the GraphQL SmartFillResult / SmartFillData shape served by
// wtx-ms-seller-backend (src/graphql/RFQ/rfqTypedef.ts), which in turn
// mirrors the multimodal extraction response from
// wtx-rfq-fill/services/document_service.process_file.
//
// Every scalar field is delivered as a per-field-confidence object so
// the UI can render tier badges, conflict banners and math-check
// warnings without re-fetching the document.
// ---------------------------------------------------------------

export type SmartFillTier = 'auto_fill' | 'needs_review' | 'manual_required';

export interface SmartFillStringField {
  value: string | null;
  confidence: number | null;
  tier: string | null;
  rawText: string | null;
  source: string | null;
}

export interface SmartFillNumericField {
  // value is left wide because the upstream LLM may return either a
  // number (1234.5) or a normalised string ("$1,234.50").
  value: number | string | null;
  unit: string | null;
  confidence: number | null;
  tier: string | null;
  rawText: string | null;
  source: string | null;
}

export interface SmartFillDimensionField {
  value: number | string | null;
  unit: string | null;
  confidence: number | null;
  tier: string | null;
  rawText: string | null;
}

export interface SmartFillBoxField {
  value: number | string | null;
  confidence: number | null;
  tier: string | null;
  rawText: string | null;
}

export interface SmartFillPackageDimensions {
  length: SmartFillDimensionField | null;
  breadth: SmartFillDimensionField | null;
  height: SmartFillDimensionField | null;
  weight: SmartFillDimensionField | null;
  numberOfBoxes: SmartFillBoxField | null;
}

// Each trade attribute is itself a per-field-confidence block.
// Keys are document-specific (haccp, fumigation, incoterm, ...).
export interface SmartFillTradeAttributeField {
  value: string | number | null;
  unit?: string | null;
  confidence?: number | null;
  tier?: string | null;
  rawText?: string | null;
  source?: string | null;
}

export type SmartFillTradeAttributeMap = Record<
  string,
  SmartFillTradeAttributeField
>;

export interface SmartFillConflict {
  field: string;
  values: unknown[];
}

export interface SmartFillMathDetails {
  reason: string | null;
  computed: number | null;
  reported: number | null;
  quantityUsed: number | null;
  deltaPct: number | null;
  tolerancePct: number | null;
}

export interface SmartFillTierSummary {
  autoFill: number;
  needsReview: number;
  manualRequired: number;
}

export interface SmartFillMeta {
  mathCheck: string | null;
  mathCheckFailed: boolean;
  mathCheckDetails: SmartFillMathDetails | null;
  conflictsPresent: boolean;
  tierSummary: SmartFillTierSummary;
}

export interface SmartFillDataPayload {
  productName: SmartFillStringField | null;
  productQuotePrice: SmartFillNumericField | null;
  estimatedPreparationTime: SmartFillNumericField | null;
  totalAmount: SmartFillNumericField | null;
  packageDimensions: SmartFillPackageDimensions | null;
  additionalNotes: SmartFillStringField | null;
  productDescription: SmartFillStringField | null;
  tradeAttributes: SmartFillTradeAttributeMap;
  keywords: string[];
  conflictsDetected: SmartFillConflict[];
  meta: SmartFillMeta;
}

export interface SmartFillResultPayload {
  success: boolean;
  message?: string | null;
  sourceType?: string | null;
  pagesAnalyzed?: number | null;
  warnings?: string[] | null;
  data?: SmartFillDataPayload | null;
}

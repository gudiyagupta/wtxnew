export type RfqStatus =
  | 'Open'
  | 'Invited'
  | 'draft'
  | 'pending'
  | 'awarded'
  | 'expired';

export interface RfqMetrics {
  views: number;
  replies: number;
  quotations: number;
}

// BRD Section 10 visual badges, mirrored from seller-be RFQRecommendationBadge.
export type RfqRecommendationBadge =
  | 'OVERSELL_RISK'
  | 'BEST_MATCH'
  | 'STOCK_FIT'
  | 'MOQ_MATCH'
  | 'PRICE_FIT'
  | 'HIGH_DEMAND';

export interface RfqItem {
  id: string;
  title: string;
  buyer: string;
  buyerId: string;
  description: string;
  preferredLocation?: string;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
  status: RfqStatus;
  expiresOn?: string;
  createdAt: string;
  updatedAt?: string;
  metrics: RfqMetrics;
  // Optional extended fields
  quantity?: number;
  unit?: string;
  integrityTracker?: boolean | null;
  productQuotePrice?: number;
  totalEstimatedValue?: number;
  estimatedPreparationTimeDays?: number;
  hasChangeRequest?: boolean;
  isSampleOrder?: boolean;
  acceptedBidDate?: string;
  numberOfBoxes?: number;
  requiredMaterials?: number;
  rfqId?: string;
  rfqType?: 'open' | 'invited';
  quoteId?: string;
  // AI recommendation match percentage (0..100). Set only for recommended RFQs.
  matchScorePercent?: number;
  // Set true only for cards rendered in the AI Recommended section.
  isAiRecommended?: boolean;
  // Oversell warning (BRD §10.6). true=risky, false=safe, null=unknown. Recommended only.
  oversellRisk?: boolean | null;
  // At most one BRD §10 secondary badge. Recommended only.
  recommendationBadge?: RfqRecommendationBadge | null;
}

export interface RfqCardProps {
  rfq: RfqItem;
  onSubmitQuotation?: (rfqId: string, type: 'open' | 'invited') => void;
  onMenuClick?: (rfqId: string, event: React.MouseEvent) => void;
  onUnverified?: () => void;
  className?: string;
  verificationStatus?: string;
  showMoreOptions?: boolean;
  // When true, the Submit Quotation button shows a loading state and is disabled
  // (used while the pre-payment readiness check is in flight).
  isSubmittingQuotation?: boolean;
}

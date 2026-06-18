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

export interface RfqItem {
  id: string;
  title: string;
  buyer: string;
  buyerId: string;
  description: string;
  preferredLocation?: string;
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
}

export interface RfqCardProps {
  rfq: RfqItem;
  onSubmitQuotation?: (rfqId: string, type: 'open' | 'invited') => void;
  onMenuClick?: (rfqId: string, event: React.MouseEvent) => void;
  onUnverified?: () => void;
  className?: string;
  verificationStatus?: string;
  showMoreOptions?: boolean;
}

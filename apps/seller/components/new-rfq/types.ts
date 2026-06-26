export type RfqStatus = 'Open'| 'Invited' | 'draft' | 'pending' | 'awarded' | 'expired';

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
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
  status: RfqStatus;
  expiresOn?: string;
  createdAt: string;
  metrics: RfqMetrics;
  // Optional extended fields used by ongoing RFQ cards and details
  quantity?: number;
  unit?: string;
  integrityTracker?: boolean | null;
  productQuotePrice?: number;
  totalEstimatedValue?: number;
  estimatedPreparationTimeDays?: number;
  hasChangeRequest?: boolean;
  unreadChangeRequestCount?: number;
  quoteId?: string;
}


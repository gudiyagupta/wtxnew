export type RfqStatus = 'active'| 'draft' | 'pending' | 'awarded' | 'expired' ;

export interface RfqMetrics {
  views: number;
  replies: number;
  quotations: number;
  applied?: number;
}

export interface RfqItem {
  id: string;
  title: string;
  isSampleOrder?: boolean;
  buyer: string;
  description: string;
  quantity?: string; // Formatted quantity with unit
  status: RfqStatus;
  rfqStatus: string;
  expiresOn?: string;
  createdAt: string;
  metrics: RfqMetrics;
  rfqType?: 'open' | 'invited';
  pendingActions?: number;
  highlight?: boolean;
  createdFor?: string; // 'Seller', 'PPD', 'Transx', etc.
  typename?: string; // 'SellerRFQ', 'PpdrRFQ', 'TransxRFQ'
  detailItems?: Array<{ label: string; value: string }>;
  customBadges?: Array<{
    label: string;
    tone?: 'Success' | 'Warning' | 'Info' | 'Neutral' | 'Danger';
  }>;
  expiryTextOverride?: string;
  poId?: string;
}


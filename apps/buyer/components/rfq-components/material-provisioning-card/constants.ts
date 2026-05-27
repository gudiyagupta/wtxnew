import { TabType, StatusFilter } from './types';

// ==================== Constants ====================

export const TABS: TabType[] = ['Find Product', 'Connect PO/RFQ', 'Arrange Transport'];

export const DEFAULT_TAB: TabType = 'Connect PO/RFQ';

export const STATUS_MAP: Record<string, string> = {
  READY_FOR_PICKUP_SELLER: 'Ready for Pickup',
  READY_FOR_PICKUP_BUYER: 'Ready for Pickup',
  READY_FOR_PICKUP_PPD: 'Ready for Pickup',
  ON_HOLD: 'On Hold',
  PROCESSING: 'Processing',
  IN_TRANSIT: 'In Transit',
  IN_TRANSIT_PPD: 'In Transit (PPD)',
  DELIVERED: 'Delivered',
  OPEN: 'Open',
  Ongoing_Discussion: 'Ongoing'
};

export const RFQ_FILTERS = {
  'Connect PO/RFQ': {
    createdFor: ['Seller'] as const,
    status: ['Raised', 'Ongoing_Discussion', 'Accepted'] as const,
    isConnected: false,
  },
  'Arrange Transport': {
    createdFor: ['Transx'] as const,
    status: ['Raised', 'Ongoing_Discussion', 'Accepted'] as const,
    isConnected: false,
  },
} as const;

// Map UI status filter to API status values
export const mapStatusToAPI = (status: StatusFilter): string[] => {
  if (status === 'all') {
    return ['Raised', 'Ongoing_Discussion', 'Cancelled', 'Accepted'];
  }
  const statusMap: Record<string, string> = {
    Raised: 'Raised',
    Ongoing: 'Ongoing_Discussion',
    Cancelled: 'Cancelled',
    Accepted: 'Accepted',
  };
  return [statusMap[status] || status];
};

export const RFQ_FETCH_CONFIG = {
  sort: 'NEW_TO_OLD' as const,
  size: 100,
  from: 0,
};


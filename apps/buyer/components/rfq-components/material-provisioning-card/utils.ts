import moment from 'moment';
import { STATUS_MAP } from './constants';
import { RFQData } from './types';

// ==================== Utility Functions ====================

export const getVendorName = (rfq: RFQData): string => {
  if (rfq.__typename === 'SellerRFQ') return rfq.sellerName || '—';
  if (rfq.__typename === 'TransxRFQ') return rfq.tranxName || '—';
  if (rfq.__typename === 'PpdrRFQ') return 'PPD';
  return '—';
};

export const getProjectHeading = (rfq: RFQData): string => {
  if (rfq.__typename === 'TransxRFQ') {
    return rfq.title || rfq.productName || 'N/A';
  }
  return rfq.productName || 'N/A';
};

export const formatDate = (date?: string): string => {
  return date ? moment(date).format('DD MMM YYYY') : 'N/A';
};

export const getStatusDisplay = (status: string): string => {
  if (!status || status === '—') return '—';
  return STATUS_MAP[status] || status;
};

export const createProductSlug = (query: string): string => {
  return query.trim().toLowerCase().replace(/\s+/g, '-');
};


import moment from 'moment';

// ============================================================================
// Types
// ============================================================================

export interface DocumentItem {
  type: 'invoice' | 'purchase-order' | 'receipt';
  name: string;
  date?: string;
  metadata?: string;
  poId?: string;
  orderId?: string;
  paymentId?: string;
}

export interface TimelineStepConfig {
  status: string;
  label: string;
  icon: 'order' | 'payment' | 'shipped' | 'delivered' | 'completed';
}

// GraphQL response types
export type ChangeLogEntry = { createdAt: string; status: string };
export type PurchaseOrderEntry = {
  poId: string;
  displayId?: string;
  createdAt?: string;
  poType: string;
  orderId: string;
};
export type PaymentReceiptEntry = {
  paymentId: string;
  displayId?: string;
  createdAt?: string;
  poType: string;
  orderId: string;
  amount?: number;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyRecord = Record<string, any>;

export type PoType = 'Ppd' | 'Seller' | 'Transx';

export interface OrderDetailsMapping {
  title: string;
  image?: string;
  category?: string;
  buyerName: string;
  vendorName: string;
  isVendorVerified: boolean;
  transactionId: string;
  poId: string;
  transactionDate?: string;
  paymentConfirmedDate?: string;
  escrowReleaseDate?: string;
  productQuotePrice?: number;
  totalEstimatedValue: number;
  paymentStatus: string;
  itemSubtotal?: number;
  platformFee?: number;
  trackerFee?: number;
  subTotal?: number;
  total?: number;
}

// ============================================================================
// Constants
// ============================================================================

export const ALL_TIMELINE_STEPS: readonly TimelineStepConfig[] = [
  { status: 'PENDING', label: 'Payment Initiated', icon: 'order' },
  { status: 'IN_ESCROW', label: 'IN_ESCROW', icon: 'payment' },
  { status: 'PAID', label: 'PAID', icon: 'shipped' },
] as const;

// ============================================================================
// Utility Functions
// ============================================================================

export const formatDate = (
  date: string | null | undefined,
  format: string
): string | undefined => (date ? moment(date).format(format) : undefined);

export const formatCurrency = (amount: number, currency = 'USD'): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

export const getVendorBusinessName = (
  orderDetails: AnyRecord,
  poType: PoType
): string => {
  if (poType === 'Ppd') return orderDetails.ppd?.businessName ?? 'N/A';
  if (poType === 'Seller') return orderDetails.seller?.businessName ?? 'N/A';

  // For Transx, check both direct transx and nested transxOrderDetails
  return (
    orderDetails.transx?.businessName ??
    orderDetails.transxOrderDetails?.[0]?.transx?.businessName ??
    orderDetails.title ??
    'N/A'
  );
};

export const getOrderImage = (orderDetails: AnyRecord, poType: PoType): string | undefined => {
  if (poType === 'Ppd') {
    return orderDetails.connectedPpdServices?.[0]?.snapshot?.serviceMedia?.[0]?.url;
  }
  return orderDetails?.item?.image;
};

// ============================================================================
// Mapping Functions
// ============================================================================

export const mapOrderToDetails = (
  orderDetails: AnyRecord,
  transaction: AnyRecord,
  poType: PoType
): OrderDetailsMapping => {
  const imageKey = getOrderImage(orderDetails, poType);

  return {
    title: orderDetails?.item?.name ?? orderDetails.title ?? 'N/A',
    image: imageKey,
    category: orderDetails?.item?.categoryName ?? orderDetails?.category,
    buyerName: orderDetails?.buyer?.fullName ?? 'N/A',
    vendorName: getVendorBusinessName(orderDetails, poType),
    isVendorVerified: false,
    transactionId: transaction.id ?? 'N/A',
    poId: orderDetails.id ?? 'N/A',
    transactionDate: formatDate(transaction.createdAt, 'MMM D, YYYY h:mm A'),
    paymentConfirmedDate: formatDate(transaction.paymentConfirmedAt, 'MMM D, YYYY h:mm A'),
    escrowReleaseDate: formatDate(transaction.escrowAutoReleaseDate, 'MMM D, YYYY'),
    productQuotePrice: orderDetails?.quoteData?.productQuotePrice ?? orderDetails?.productQuotePrice,
    totalEstimatedValue: transaction.amount ?? 0,
    paymentStatus: `Full payment (${formatCurrency(transaction?.amount ?? 0)}), via ${transaction?.paymentFlow ?? 'MANUAL'}`,
    itemSubtotal: orderDetails?.quoteData?.productQuotePrice ?? orderDetails?.subTotal,
    platformFee: transaction.fees,
    trackerFee: transaction.trackerFee,
    subTotal: orderDetails.subTotal,
    total: transaction.amount,
  };
};

// ============================================================================
// Timeline Helpers
// ============================================================================

export const buildTimestampMap = (changeLog: ChangeLogEntry[]): Record<string, string> =>
  changeLog.reduce<Record<string, string>>((acc, entry) => {
    acc[entry.status.toUpperCase()] = moment(entry.createdAt).format('MMM D, h:mm A');
    return acc;
  }, {});

export const buildTimelineSteps = (
  changeLog: ChangeLogEntry[],
  currentStatus?: string
): Array<{
  label: string;
  icon: 'order' | 'payment' | 'shipped' | 'delivered' | 'completed';
  date?: string;
  completed: boolean;
  active: boolean;
}> => {
  const timestampMap = buildTimestampMap(changeLog);
  const lastStatus = changeLog[changeLog.length - 1]?.status?.toUpperCase();
  const lastCompletedIndex = ALL_TIMELINE_STEPS.findIndex((step) => step.status === lastStatus);

  return ALL_TIMELINE_STEPS.map((step, index) => ({
    label: step.label,
    icon: step.icon,
    date: timestampMap[step.status],
    completed: lastCompletedIndex >= 0 ? index <= lastCompletedIndex : false,
    active: lastCompletedIndex >= 0 && index === lastCompletedIndex + 1,
  }));
};

// ============================================================================
// Document Helpers
// ============================================================================

export const buildDocumentItems = (
  filteredPurchaseOrders: PurchaseOrderEntry[],
  filteredPaymentReceipts: PaymentReceiptEntry[]
): DocumentItem[] => [
  ...filteredPurchaseOrders.map((po) => ({
    type: 'purchase-order' as const,
    name: 'Purchase Order',
    date: formatDate(po.createdAt, 'MMM D, YYYY'),
    metadata: `PDF · ${po.displayId ?? po.poId}`,
    poId: po.poId,
    orderId: po.orderId,
  })),
  ...filteredPaymentReceipts.map((pr) => ({
    type: 'receipt' as const,
    name: 'Payment Receipt',
    date: formatDate(pr.createdAt, 'MMM D, h:mm A'),
    metadata: `PDF · ${formatDate(pr.createdAt, 'MMM D, h:mm A') ?? 'N/A'}`,
    orderId: pr.orderId,
    paymentId: pr.paymentId,
  })),
];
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

// PPD specific types
export interface PPDItem {
  name?: string;
  image?: string;
  categoryName?: string;
}

export interface PPDBuyer {
  fullName?: string;
  email?: string;
  phone?: string;
}

export interface PPDSeller {
  businessName?: string;
  email?: string;
  phone?: string;
}

export interface PPDProductData {
  productName?: string;
}

export interface PPDConnectedPpdService {
  snapshot?: {
    serviceMedia?: Array<{ url?: string }>;
  };
}

export interface PPDOrderDetails {
  id?: string;
  item?: PPDItem;
  productData?: PPDProductData;
  category?: string;
  categoryName?: string;
  subcategoryName?: string;
  buyer?: PPDBuyer;
  seller?: PPDSeller;
  ppd?: { businessName?: string };
  connectedPpdServices?: PPDConnectedPpdService[];
  productQuotePrice?: number;
  subTotal?: number;
  deliveryTotal?: number;
  total?: number;
}

export interface PPDTransaction {
  id?: string;
  referenceId?: string;
  amount?: number;
  fees?: number;
  trackerFee?: number;
  createdAt?: string;
  paymentConfirmedAt?: string;
  escrowAutoReleaseDate?: string;
  paymentFlow?: string;
  paymentBy?: string;
  changeLog?: ChangeLogEntry[];
}

export interface PPDOrderMapping {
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
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(
    amount
  );

// PPD specific helpers
export const getOrderImage = (
  orderDetails: PPDOrderDetails
): string | undefined => {
  return orderDetails.connectedPpdServices?.[0]?.snapshot?.serviceMedia?.[0]
    ?.url;
};

export const getVendorBusinessName = (
  orderDetails: PPDOrderDetails
): string => {
  return orderDetails?.ppd?.businessName ?? 'N/A';
};

export const getBuyerName = (orderDetails: PPDOrderDetails): string => {
  return orderDetails?.buyer?.fullName ?? 'N/A';
};

// ============================================================================
// Mapping Functions
// ============================================================================

export const mapOrderToDetails = (
  orderDetails: PPDOrderDetails,
  transaction: PPDTransaction
): PPDOrderMapping => {
  const imageKey = getOrderImage(orderDetails);

  return {
    title:
      orderDetails?.item?.name ??
      orderDetails?.productData?.productName ??
      'N/A',
    image: imageKey,
    category: orderDetails?.category ?? orderDetails?.categoryName,
    buyerName: getBuyerName(orderDetails),
    vendorName: getVendorBusinessName(orderDetails),
    isVendorVerified: false,
    transactionId: transaction.id ?? transaction?.referenceId ?? 'N/A',
    poId: orderDetails.id ?? 'N/A',
    transactionDate: formatDate(transaction.createdAt, 'MMM D, YYYY h:mm A'),
    paymentConfirmedDate: formatDate(
      transaction.paymentConfirmedAt,
      'MMM D, YYYY h:mm A'
    ),
    escrowReleaseDate: formatDate(
      transaction.escrowAutoReleaseDate,
      'MMM D, YYYY'
    ),
    productQuotePrice: orderDetails?.productQuotePrice,
    totalEstimatedValue: transaction.amount ?? 0,
    paymentStatus: `Full payment (${formatCurrency(
      transaction?.amount ?? 0
    )}), via ${transaction?.paymentFlow ?? transaction?.paymentBy ?? 'MANUAL'}`,
    itemSubtotal: orderDetails?.subTotal,
    platformFee: transaction.fees,
    trackerFee: transaction?.trackerFee ?? 0,
    subTotal: Number(orderDetails.subTotal) ?? 0,
    total: Number(transaction.amount) ?? 0,
  };
};

// ============================================================================
// Timeline Helpers
// ============================================================================

export const buildTimestampMap = (
  changeLog: ChangeLogEntry[]
): Record<string, string> =>
  changeLog.reduce<Record<string, string>>((acc, entry) => {
    acc[entry.status.toUpperCase()] = moment(entry.createdAt).format(
      'MMM D, h:mm A'
    );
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

  // Use currentStatus if provided, otherwise fall back to last changeLog entry
  const effectiveStatus =
    currentStatus?.toUpperCase() ??
    changeLog[changeLog.length - 1]?.status?.toUpperCase();

  const lastCompletedIndex = ALL_TIMELINE_STEPS.findIndex(
    (step) => step.status === effectiveStatus
  );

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

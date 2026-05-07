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

// Seller specific types
export interface SellerItem {
  name?: string;
  image?: string;
  categoryName?: string;
}

export interface SellerBuyer {
  id?: string;
  fullName?: string;
  businessName?: string;
  email?: string;
  phone?: string;
}

export interface SellerOrderDetails {
  id?: string;
  title?: string;
  item?: SellerItem;
  categoryName?: string;
  subcategoryName?: string;
  buyer?: SellerBuyer;
  seller?: SellerBuyer;
  subTotal?: number;
  deliveryTotal?: number;
  total?: number;
  productRating?: number;
  trackerFee?: number;
  quoteData?: {
    estimateTime?: number[];
    overAllPrice: number;
    productQuotePrice: number;
    productName: string;
  };
}

export interface SellerPayment {
  id?: string;
  referenceId?: string;
  orderNumber?: string;
  amount?: number;
  fees?: number;
  trackerFee?: number;
  createdAt?: string;
  updatedAt?: string;
  paymentConfirmedAt?: string;
  escrowAutoReleaseDate?: string;
  paymentFlow?: string;
  paymentBy?: string;
  transactionStatus?: string;
  changeLog?: ChangeLogEntry[];
}

export interface SellerOrderMapping {
  title: string;
  image?: string;
  category?: string;
  rating?: number;
  buyerName: string;
  buyerId?: string;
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

// Seller specific helpers
export const getOrderImage = (
  orderDetails: SellerOrderDetails
): string | undefined => {
  return orderDetails?.item?.image;
};

export const getBuyerName = (orderDetails: SellerOrderDetails): string => {
  return orderDetails?.buyer?.fullName ?? 'N/A';
};

export const getBuyerId = (
  orderDetails: SellerOrderDetails
): string | undefined => {
  return orderDetails?.buyer?.id;
};

export const getVendorName = (orderDetails: SellerOrderDetails): string => {
  return orderDetails?.seller?.businessName ?? 'N/A';
};

// ============================================================================
// Mapping Functions
// ============================================================================

export const mapOrderToDetails = (
  orderDetails: SellerOrderDetails,
  payment: SellerPayment
): SellerOrderMapping => {
  const imageKey = getOrderImage(orderDetails);

  return {
    title: orderDetails?.title ?? orderDetails?.item?.name ?? 'N/A',
    image: imageKey,
    category: orderDetails?.categoryName ?? orderDetails?.item?.categoryName,
    rating: orderDetails?.productRating,
    buyerName: getBuyerName(orderDetails),
    buyerId: getBuyerId(orderDetails),
    vendorName: getVendorName(orderDetails),
    isVendorVerified: false,
    transactionId: payment.id ?? payment.referenceId ?? 'N/A',
    poId: orderDetails.id ?? 'N/A',
    transactionDate: formatDate(payment.createdAt, 'MMM D, YYYY h:mm A'),
    paymentConfirmedDate: formatDate(
      payment.paymentConfirmedAt,
      'MMM D, YYYY h:mm A'
    ),
    escrowReleaseDate: formatDate(payment.escrowAutoReleaseDate, 'MMM D, YYYY'),
    productQuotePrice: orderDetails?.quoteData?.productQuotePrice,
    totalEstimatedValue: Number(payment.amount) ?? 0,
    paymentStatus: `Full payment (${formatCurrency(
      payment?.amount ?? 0
    )}), via ${payment?.paymentFlow ?? 'PayX'}`,
    itemSubtotal: Number(orderDetails?.subTotal) ?? 0,
    platformFee: Number(payment.fees) ?? 0,
    trackerFee: Number(orderDetails?.trackerFee) ?? 0,
    subTotal: Number(orderDetails?.subTotal) ?? 0,
    total: Number(payment.amount) ?? 0,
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
  currentStatus?: string
): Array<{
  label: string;
  icon: 'order' | 'payment' | 'shipped' | 'delivered' | 'completed';
  date?: string;
  completed: boolean;
  active: boolean;
}> => {
  const effectiveStatus = currentStatus?.toUpperCase();
  const lastCompletedIndex = ALL_TIMELINE_STEPS.findIndex(
    (step) => step.status === effectiveStatus
  );

  return ALL_TIMELINE_STEPS.map((step, index) => ({
    label: step.label,
    icon: step.icon,
    date: undefined,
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

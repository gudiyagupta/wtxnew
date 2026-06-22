type DsrCustodyContext = 'buyer' | 'ppd' | 'seller' | 'default';

export interface DsrCustodyStatusOptions {
  orderStatus?: string | null;
  orderData?: any;
  connectedOrdersData?: any;
  timeline?: Record<string, any> | null;
  rfqType?: string | null;
  sourcing?: string | null;
  serviceType?: string | null;
  title?: string | null;
  description?: string | null;
  context?: DsrCustodyContext;
}

const FINAL_DELIVERY_FLOW_MARKERS = ['BSPG', 'BSGP', 'FINAL PICKUP FROM PPD', 'BUYER > GOX'];
const CANCELLED_STATUSES = new Set(['CANCELLED', 'CANCELED', 'RETURNED']);
const PRE_PAYMENT_STATUSES = new Set([
  'ACCEPTED',
  'COMMISSIONING_STAGE',
  'PAYMENT_INITIATED',
  'PAYMENT_PROCESSING',
  'PAYMENT_FAILED',
]);
const INBOUND_DELIVERED_STATUSES = new Set([
  'DELIVERED',
  'DELIVERED_TO_PPD',
  'PROCESSING',
  'READY_FOR_PICKUP_PPD',
  'READY_FOR_PICKUP',
  'IN_TRANSIT',
  'IN_TRANSIT_PPD',
]);
const FINAL_DELIVERED_STATUSES = new Set(['DELIVERED']);

const ensureArray = (value: any): any[] => {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (value) {
    return [value];
  }

  return [];
};

const normalizeStatus = (status?: string | null) =>
  String(status || '')
    .trim()
    .replace(/[\s-]+/g, '_')
    .toUpperCase();

const toCount = (value: any) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

const hasCountValue = (value: any) =>
  value !== undefined && value !== null && String(value).trim() !== '';

const countOrdersByStatus = (orders: any[], deliveredStatuses: Set<string>) =>
  orders.reduce((total, item) => {
    const normalized = normalizeStatus(
      item?.orderStatus || item?.status || item?.actualOrderStatus
    );

    return deliveredStatuses.has(normalized) ? total + 1 : total;
  }, 0);

const collectSellerOrders = (orderData?: any, connectedOrdersData?: any) => {
  const orderLevelSellerOrders = ensureArray(orderData?.sellerOrderDetails);
  if (orderLevelSellerOrders.length > 0) {
    return orderLevelSellerOrders;
  }

  const connectedSellerOrders = ensureArray(connectedOrdersData?.sellerOrders);
  if (connectedSellerOrders.length > 0) {
    return connectedSellerOrders;
  }

  return ensureArray(connectedOrdersData?.order?.sellerOrderDetails);
};

const collectFinalDeliveryOrders = (orderData?: any, connectedOrdersData?: any) => {
  const orderLevelTransxOrders = ensureArray(orderData?.transxOrderDetails);
  if (orderLevelTransxOrders.length > 0) {
    return orderLevelTransxOrders;
  }

  const connectedTransxOrders = ensureArray(connectedOrdersData?.transxOrders);
  if (connectedTransxOrders.length > 0) {
    return connectedTransxOrders;
  }

  return ensureArray(connectedOrdersData?.order?.transxOrderDetails);
};

export const getLegacyDsrCustodyStatus = (orderStatus?: string | null) => {
  const normalizedStatus = normalizeStatus(orderStatus);

  switch (normalizedStatus) {
    case 'ACCEPTED':
    case 'COMMISSIONING_STAGE':
    case 'PAYMENT_INITIATED':
    case 'PAYMENT_FAILED':
      return 'Awaiting Payment';

    case 'PAYMENT_PROCESSING':
    case 'PAYMENT_VERIFIED':
    case 'ON_HOLD':
      return 'Processing Not Started';

    case 'OPEN':
    case 'READY_FOR_PICKUP':
    case 'READY_FOR_PICKUP_SELLER':
    case 'READY_FOR_PICKUP_BUYER':
    case 'READY_FOR_PICKUP_PPD':
      return 'Preparing Dispatch';

    case 'IN_TRANSIT':
    case 'IN_TRANSIT_PPD':
      return 'In Distribution';

    case 'PROCESS':
    case 'PROCESSING':
      return 'Partially Delivered';

    case 'DELIVERED':
      return 'Fully Delivered';

    case 'CANCELLED':
    case 'CANCELED':
    case 'RETURNED':
      return 'Cancelled';

    default:
      return 'Processing Not Started';
  }
};

export const canOpenDsrCustodyModal = (dsrCustodyStatus?: string | null) =>
  !new Set(['AWAITING_PAYMENT', 'PROCESSING_NOT_STARTED']).has(
    normalizeStatus(dsrCustodyStatus)
  );

export const isBspgDsrFlow = ({
  orderData,
  rfqType,
  sourcing,
  serviceType,
  title,
  description,
}: DsrCustodyStatusOptions) => {
  const flowSignal = [
    rfqType,
    sourcing,
    serviceType,
    title,
    description,
    orderData?.rfqType,
    orderData?.sourcing,
    orderData?.serviceType,
    orderData?.title,
    orderData?.description,
    orderData?.transxOrderDetails?.[0]?.serviceType,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  return FINAL_DELIVERY_FLOW_MARKERS.some((marker) =>
    flowSignal.includes(marker)
  );
};

export const isB2bDsrFlow = ({
  orderData,
  connectedOrdersData,
}: DsrCustodyStatusOptions) => {
  return Boolean(
    orderData?.transxPo?.isBuyerToBuyerDelivery ||
      orderData?.isBuyerToBuyerDelivery ||
      connectedOrdersData?.order?.transxPo?.isBuyerToBuyerDelivery ||
      connectedOrdersData?.transxPo?.isBuyerToBuyerDelivery
  );
};

export const getB2bDsrCustodyStatus = ({
  orderStatus,
}: DsrCustodyStatusOptions) => {
  const normalizedStatus = normalizeStatus(orderStatus);

  if (CANCELLED_STATUSES.has(normalizedStatus)) {
    return 'Cancelled';
  }

  if (PRE_PAYMENT_STATUSES.has(normalizedStatus)) {
    return 'Awaiting Payment';
  }

  if (FINAL_DELIVERED_STATUSES.has(normalizedStatus)) {
    return 'Fully Delivered';
  }

  return 'In Distribution';
};

export const getBspgDsrCustodyStatus = ({
  orderStatus,
  orderData,
  connectedOrdersData,
  timeline,
}: DsrCustodyStatusOptions) => {
  const normalizedStatus = normalizeStatus(orderStatus);
  const hasFinalDistributionTimeline =
    timeline?.READY_FOR_PICKUP === true ||
    timeline?.READY_FOR_PICKUP_PPD === true ||
    timeline?.IN_TRANSIT === true ||
    timeline?.IN_TRANSIT_PPD === true;

  if (CANCELLED_STATUSES.has(normalizedStatus)) {
    return 'Cancelled';
  }

  if (PRE_PAYMENT_STATUSES.has(normalizedStatus)) {
    return 'Awaiting Payment';
  }

  const sellerOrders = collectSellerOrders(orderData, connectedOrdersData);
  const finalDeliveryOrders = collectFinalDeliveryOrders(
    orderData,
    connectedOrdersData
  );

  const totalInboundUnits = hasCountValue(timeline?.TotalInboundUnits)
    ? toCount(timeline?.TotalInboundUnits)
    : sellerOrders.length;
  const inboundDelivered = hasCountValue(timeline?.InboundDelivered)
    ? toCount(timeline?.InboundDelivered)
    : countOrdersByStatus(sellerOrders, INBOUND_DELIVERED_STATUSES);
  const totalFinalUnits = hasCountValue(timeline?.TotalTransxUnits)
    ? toCount(timeline?.TotalTransxUnits)
    : finalDeliveryOrders.length;
  const finalDelivered = hasCountValue(timeline?.TransxDelivered)
    ? toCount(timeline?.TransxDelivered)
    : countOrdersByStatus(finalDeliveryOrders, FINAL_DELIVERED_STATUSES);

  if (totalFinalUnits > 0) {
    if (finalDelivered >= totalFinalUnits) {
      return 'Fully Delivered';
    }

    if (finalDelivered > 0) {
      return 'Partially Delivered';
    }

    return 'In Distribution';
  }

  if (
    totalInboundUnits > 0 &&
    inboundDelivered >= totalInboundUnits &&
    hasFinalDistributionTimeline
  ) {
    return 'In Distribution';
  }

  if (totalInboundUnits > 0) {
    if (inboundDelivered >= totalInboundUnits) {
      return 'At PPD – Production';
    }

    return 'Raw Material Collection';
  }

  switch (normalizedStatus) {
    case 'PAYMENT_VERIFIED':
    case 'ON_HOLD':
      return 'Processing Not Started';

    case 'OPEN':
    case 'PROCESS':
    case 'DELIVER_TO_PPD':
      return 'Raw Material Collection';

    case 'PROCESSING':
      return 'At PPD – Production';

    case 'READY_FOR_PICKUP':
    case 'READY_FOR_PICKUP_PPD':
    case 'IN_TRANSIT':
    case 'IN_TRANSIT_PPD':
      return 'In Distribution';

    case 'DELIVERED':
      return 'Fully Delivered';

    default:
      return 'Raw Material Collection';
  }
};

export const getSellerBspgDsrCustodyStatus = ({
  orderStatus,
  orderData,
  connectedOrdersData,
  timeline,
}: DsrCustodyStatusOptions) => {
  const normalizedStatus = normalizeStatus(orderStatus);
  const hasFinalDistributionTimeline =
    timeline?.READY_FOR_PICKUP === true ||
    timeline?.READY_FOR_PICKUP_PPD === true ||
    timeline?.IN_TRANSIT === true ||
    timeline?.IN_TRANSIT_PPD === true;

  if (CANCELLED_STATUSES.has(normalizedStatus)) {
    return 'Cancelled';
  }

  if (PRE_PAYMENT_STATUSES.has(normalizedStatus)) {
    return 'Awaiting Payment';
  }

  const sellerOrders = collectSellerOrders(orderData, connectedOrdersData);
  const finalDeliveryOrders = collectFinalDeliveryOrders(
    orderData,
    connectedOrdersData
  );

  const totalInboundUnits = hasCountValue(timeline?.TotalInboundUnits)
    ? toCount(timeline?.TotalInboundUnits)
    : sellerOrders.length;
  const inboundDelivered = hasCountValue(timeline?.InboundDelivered)
    ? toCount(timeline?.InboundDelivered)
    : countOrdersByStatus(sellerOrders, INBOUND_DELIVERED_STATUSES);
  const totalFinalUnits = hasCountValue(timeline?.TotalTransxUnits)
    ? toCount(timeline?.TotalTransxUnits)
    : finalDeliveryOrders.length;
  const finalDelivered = hasCountValue(timeline?.TransxDelivered)
    ? toCount(timeline?.TransxDelivered)
    : countOrdersByStatus(finalDeliveryOrders, FINAL_DELIVERED_STATUSES);

  if (totalFinalUnits > 0) {
    if (finalDelivered >= totalFinalUnits) {
      return 'Fully Delivered';
    }

    if (finalDelivered > 0) {
      return 'Partially Delivered';
    }

    return 'In Distribution';
  }

  if (
    totalInboundUnits > 0 &&
    inboundDelivered >= totalInboundUnits &&
    hasFinalDistributionTimeline
  ) {
    return 'In Distribution';
  }

  if (totalInboundUnits > 0) {
    if (inboundDelivered >= totalInboundUnits) {
      return 'At PPD - Production';
    }

    return 'Raw Material Collection';
  }

  switch (normalizedStatus) {
    case 'PAYMENT_VERIFIED':
    case 'ON_HOLD':
      return 'Processing Not Started';

    case 'OPEN':
    case 'PROCESS':
    case 'PROCESSING':
    case 'READY_FOR_PICKUP':
    case 'READY_FOR_PICKUP_SELLER':
    case 'READY_FOR_PICKUP_PPD':
    case 'IN_TRANSIT':
    case 'IN_TRANSIT_PPD':
    case 'DELIVER_TO_PPD':
      return 'Raw Material Collection';

    case 'DELIVERED':
      return 'At PPD - Production';

    default:
      return 'Raw Material Collection';
  }
};

export const getDsrCustodyStatus = (options: DsrCustodyStatusOptions) => {
  const { context = 'default' } = options;

  if (context === 'seller') {
    if (isBspgDsrFlow(options)) {
      return getSellerBspgDsrCustodyStatus(options);
    }

    return getLegacyDsrCustodyStatus(options.orderStatus);
  }

  if (isB2bDsrFlow(options)) {
    return getB2bDsrCustodyStatus(options);
  }

  if (!isBspgDsrFlow(options)) {
    return getLegacyDsrCustodyStatus(options.orderStatus);
  }

  return getBspgDsrCustodyStatus(options);
};

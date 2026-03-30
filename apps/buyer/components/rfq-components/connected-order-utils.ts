const DEFAULT_ORDER_ID_KEYS = [
  'id',
  'transxId',
  'transxID',
  'orderId',
  'poId',
  'mainOrderId',
  'sellerId',
];

export const parseReviewFlagValue = (value: any): boolean | null => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    if (value === 1) {
      return true;
    }
    if (value === 0) {
      return false;
    }
  }

  if (typeof value === 'string') {
    const normalizedValue = value.trim().toLowerCase();
    if (normalizedValue === 'true') {
      return true;
    }
    if (normalizedValue === 'false') {
      return false;
    }
  }

  return null;
};

export const isReviewFlagTrue = (value: any): boolean =>
  parseReviewFlagValue(value) === true;

const resolveRecordRole = (record?: any): 'seller' | 'ppd' | 'transx' => {
  const poType = String(record?.poType || record?.PoType || '')
    .trim()
    .toLowerCase();

  if (
    poType.includes('transx') ||
    poType.includes('gox') ||
    record?.transxId ||
    record?.transXOrderType
  ) {
    return 'transx';
  }

  if (
    poType.includes('ppd') ||
    record?.ppdId ||
    record?.ppd ||
    record?.ppdr
  ) {
    return 'ppd';
  }

  return 'seller';
};

export const isRecordReviewSubmitted = (
  record: any,
  role?: 'seller' | 'ppd' | 'transx'
): boolean => {
  const resolvedRole = role || resolveRecordRole(record);
  const reviewAdded = parseReviewFlagValue(record?.isReviewAdded);
  const ppdReviewAdded = parseReviewFlagValue(record?.isPPDReviewAdded);
  const transxReviewAdded = parseReviewFlagValue(record?.isTransxReviewAdded);

  if (reviewAdded !== null) {
    return reviewAdded;
  }

  if (resolvedRole === 'ppd' && ppdReviewAdded !== null) {
    return ppdReviewAdded;
  }

  if (resolvedRole === 'transx' && transxReviewAdded !== null) {
    return transxReviewAdded;
  }

  return false;
};

export const getUniqueOrderRecords = <T extends Record<string, any>>(
  orders: T[] = [],
  idKeys: string[] = DEFAULT_ORDER_ID_KEYS
): T[] => {
  const seenIds = new Set<string>();

  return orders.filter((item) => {
    const recordId = idKeys
      .map((key) => String(item?.[key] || '').trim())
      .find(Boolean);

    if (!recordId || seenIds.has(recordId)) {
      return false;
    }

    seenIds.add(recordId);
    return true;
  });
};

export const hasConnectedOrderData = (connectedOrdersData?: any): boolean => {
  const sellerOrders = Array.isArray(connectedOrdersData?.sellerOrders)
    ? connectedOrdersData.sellerOrders
    : [];
  const transxOrders = Array.isArray(connectedOrdersData?.transxOrders)
    ? connectedOrdersData.transxOrders
    : [];

  return (
    Boolean(connectedOrdersData?.order) ||
    sellerOrders.length > 0 ||
    transxOrders.length > 0
  );
};

export const areAllConnectedOrderReviewsSubmitted = (
  connectedOrdersData?: any,
  fallbackMainOrder?: any
): boolean => {
  const mainOrder = connectedOrdersData?.order || fallbackMainOrder || null;
  const sellerOrders = getUniqueOrderRecords(
    Array.isArray(connectedOrdersData?.sellerOrders)
      ? connectedOrdersData.sellerOrders
      : []
  );
  const transxOrders = getUniqueOrderRecords(
    Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : []
  );

  if (!hasConnectedOrderData(connectedOrdersData)) {
    return isRecordReviewSubmitted(fallbackMainOrder);
  }

  if (transxOrders.length === 0) {
    return isRecordReviewSubmitted(mainOrder);
  }

  const relatedReviewStates = [
    isRecordReviewSubmitted(mainOrder),
    ...sellerOrders.map((item) => isRecordReviewSubmitted(item, 'seller')),
    ...transxOrders.map((item) => isRecordReviewSubmitted(item, 'transx')),
  ];

  return (
    relatedReviewStates.length > 0 &&
    relatedReviewStates.every(Boolean)
  );
};

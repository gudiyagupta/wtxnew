export type ReviewStep = 'delivery' | 'buyer' | 'ppd';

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

export const getReviewRecordId = (item: any, fallbackId = '') =>
  [
    item?.id,
    item?.poId,
    item?.orderId,
    item?.transxOrderId,
    item?.transxId,
    item?.transxID,
    item?.mainOrderId,
    item?.sellerId,
    item?.buyerId,
  ]
    .map((value) => String(value || '').trim())
    .find(Boolean) || fallbackId;

export const getReviewCandidateIds = (item: any) =>
  [
    item?.id,
    item?.poId,
    item?.orderId,
    item?.transxOrderId,
    item?.transxId,
    item?.transxID,
    item?.mainOrderId,
    item?.sellerId,
    item?.buyerId,
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

export const buildReviewRecordKey = (
  step: ReviewStep,
  item: any,
  fallbackId = ''
) => `${step}:${getReviewRecordId(item, fallbackId)}`;

export const getBuyerRevieweeId = (record: any) =>
  record?.buyer?.id ||
  record?.buyer?.buyerId ||
  record?.buyer?.userId ||
  record?.buyerId ||
  record?.buyerID ||
  null;

export const getTransxRevieweeId = (record: any) =>
  record?.transx?.id ||
  record?.transxId ||
  record?.transxID ||
  null;

export const getPpdRevieweeId = (record: any) =>
  record?.ppd?.id ||
  record?.ppdr?.id ||
  record?.ppdId ||
  record?.ppdID ||
  null;

export const hasReviewTargetForStep = (record: any, step: ReviewStep) => {
  if (step === 'delivery') {
    return Boolean(getTransxRevieweeId(record));
  }

  if (step === 'ppd') {
    return Boolean(getPpdRevieweeId(record));
  }

  return Boolean(getBuyerRevieweeId(record));
};

export const isReviewPendingForStep = (record: any, step: ReviewStep) => {
  if (!record) {
    return false;
  }

  const reviewAddedFlag = parseReviewFlagValue(record?.isReviewAdded);
  if (reviewAddedFlag !== null) {
    return reviewAddedFlag === false;
  }

  if (step === 'delivery') {
    const transxReviewFlag = parseReviewFlagValue(record?.isTransxReviewAdded);
    if (transxReviewFlag !== null) {
      return transxReviewFlag === false;
    }
  }

  if (step === 'ppd') {
    const ppdReviewFlag = parseReviewFlagValue(record?.isPPDReviewAdded);
    if (ppdReviewFlag !== null) {
      return ppdReviewFlag === false;
    }
  }

  return true;
};

export const isReviewSubmittedForStep = (record: any, step: ReviewStep) =>
  hasReviewTargetForStep(record, step) && !isReviewPendingForStep(record, step);

export const getUniqueOrderRecords = <T extends Record<string, any>>(
  orders: T[] = []
): T[] => {
  const seenIds = new Set<string>();

  return orders.filter((item, index) => {
    const recordId = getReviewRecordId(item, `record-${index}`);

    if (seenIds.has(recordId)) {
      return false;
    }

    seenIds.add(recordId);
    return true;
  });
};

export const buildPendingReviewQueue = <T>(
  items: T[] = [],
  step: ReviewStep,
  normalizeRecord?: (item: T) => T
) => {
  const seenIds = new Set<string>();

  return items.reduce<T[]>((acc, item, index) => {
    const normalizedItem = normalizeRecord ? normalizeRecord(item) : item;

    if (!hasReviewTargetForStep(normalizedItem, step)) {
      return acc;
    }

    if (!isReviewPendingForStep(normalizedItem, step)) {
      return acc;
    }

    const recordKey = buildReviewRecordKey(
      step,
      normalizedItem,
      `pending-${step}-${index}`
    );

    if (seenIds.has(recordKey)) {
      return acc;
    }

    seenIds.add(recordKey);
    acc.push(normalizedItem);
    return acc;
  }, []);
};

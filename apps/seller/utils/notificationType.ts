type SellerNotificationInput = {
  type?: string | null;
  title?: string | null;
  content?: string | null;
  app?: string | null;
};

const ORDER_KEYWORDS = [
  'ORDER',
  'DELIVERY COMPLETED',
  'DELIVERED SUCCESSFULLY',
  'ORDER DELIVERED',
  'READY FOR PICKUP',
  'DRIVER ASSIGNED',
  'IN TRANSIT',
  'SHIPMENT',
  'PICKED UP',
  'ON ITS WAY',
];

export const resolveSellerNotificationType = ({
  type,
  title,
  content,
  app,
}: SellerNotificationInput): string => {
  const normalizedType = (type || '').trim().toUpperCase();

  if (normalizedType && normalizedType !== 'COMPLETED_ORDER') {
    return normalizedType;
  }

  const searchableText = [title, content, app]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  if (
    searchableText.includes('PAYMENT') ||
    searchableText.includes('ESCROW') ||
    searchableText.includes('PAYOUT')
  ) {
    return 'PAYMENT';
  }

  if (
    searchableText.includes('QUOTE') ||
    searchableText.includes('QUOTATION')
  ) {
    return 'QUOTE';
  }

  if (searchableText.includes('CHAT') || searchableText.includes('MESSAGE')) {
    return 'CHAT';
  }

  if (searchableText.includes('RFQ')) {
    return 'RFQ';
  }

  if (searchableText.includes('PRODUCT')) {
    return 'PRODUCT';
  }

  if (
    normalizedType === 'COMPLETED_ORDER' ||
    ORDER_KEYWORDS.some((keyword) => searchableText.includes(keyword))
  ) {
    return 'ORDER';
  }

  return '';
};

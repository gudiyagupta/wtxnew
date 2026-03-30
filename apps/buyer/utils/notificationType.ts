type BuyerNotificationInput = {
  type?: string | null;
  title?: string | null;
  content?: string | null;
  app?: string | null;
};

type BuyerNotificationRouteOptions = {
  rfqPath: string;
  orderMode: 'active-track' | 'orders-track';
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

export const resolveBuyerNotificationType = ({
  type,
  title,
  content,
  app,
}: BuyerNotificationInput): string => {
  const normalizedType = (type || '').trim().toUpperCase();

  if (normalizedType && normalizedType !== 'COMPLETED_ORDER') {
    return normalizedType;
  }

  const searchableText = [title, content, app]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  if (searchableText.includes('PAYMENT') || searchableText.includes('ESCROW')) {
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

  if (
    normalizedType === 'COMPLETED_ORDER' ||
    ORDER_KEYWORDS.some((keyword) => searchableText.includes(keyword))
  ) {
    return 'ORDER';
  }

  return '';
};

export const getBuyerNotificationRedirectPath = (
  notification: BuyerNotificationInput & { typeId?: string | null },
  options: BuyerNotificationRouteOptions
): string => {
  const notificationType = resolveBuyerNotificationType(notification);

  switch (notificationType) {
    case 'CHAT':
      return '/app/message';
    case 'RFQ':
    case 'QUOTE':
      return options.rfqPath;
    case 'PAYMENT':
      return '/app/transactions';
    case 'ORDER':
      if (options.orderMode === 'orders-track') {
        return notification.typeId
          ? `/app/orders/track-order/${notification.typeId}`
          : '/app/orders';
      }

      return notification.typeId
        ? `/app/active-order/track-order?id=${notification.typeId}`
        : '/app/active-order';
    default:
      return '';
  }
};

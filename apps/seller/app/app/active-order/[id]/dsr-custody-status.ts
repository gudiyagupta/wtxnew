export const getDummyDsrMacroStatus = (orderStatus?: string | null) => {
  const normalizedStatus = String(orderStatus || '')
    .trim()
    .replace(/[\s-]+/g, '_')
    .toUpperCase();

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
